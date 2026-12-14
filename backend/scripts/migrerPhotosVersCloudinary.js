// scripts/migrerPhotosVersCloudinary.js
//
// À lancer UNE FOIS, depuis backend/ : récupère les photos d'employés encore
// stockées en local (simples noms de fichiers dans backend/uploads/), les envoie
// vers Cloudinary et remplace, en base, le nom de fichier par l'URL permanente.
//
//   node scripts/migrerPhotosVersCloudinary.js             → simulation (ne modifie rien)
//   node scripts/migrerPhotosVersCloudinary.js --appliquer → migration réelle
//
// Les photos dont le fichier n'existe plus sur cette machine (par exemple celles
// déposées en ligne avant la migration, effacées par l'hébergeur) sont listées :
// il faudra les ré-uploader via la page « Modifier » de l'employé.
const fs = require("fs");
const path = require("path");

async function migrer({ Employe, televerserBuffer, dossierUploads, appliquer, log = console.log }) {
  const bilan = { dejaSurCloudinary: 0, aMigrer: 0, migrees: 0, introuvables: [] };
  const employes = await Employe.find({ photo: { $exists: true, $ne: [] } }).select("matricule nom prenom photo");

  for (const employe of employes) {
    const nouvelles = [...employe.photo];
    let modifie = false;

    for (let i = 0; i < employe.photo.length; i++) {
      const photo = employe.photo[i];
      if (/^https?:\/\//i.test(photo)) { bilan.dejaSurCloudinary++; continue; }

      const chemin = path.join(dossierUploads, path.basename(photo));
      if (!fs.existsSync(chemin)) {
        bilan.introuvables.push({ matricule: employe.matricule, nom: `${employe.prenom} ${employe.nom}`, photo });
        continue;
      }

      bilan.aMigrer++;
      if (!appliquer) { log(`  à migrer : ${employe.matricule} ← ${photo}`); continue; }

      nouvelles[i] = await televerserBuffer(fs.readFileSync(chemin));
      bilan.migrees++;
      modifie = true;
      log(`  migrée   : ${employe.matricule} ← ${photo}`);
    }

    // updateOne plutôt que save() : on ne touche qu'au champ photo, sans revalidation du reste
    if (appliquer && modifie) await Employe.updateOne({ _id: employe._id }, { $set: { photo: nouvelles } });
  }
  return bilan;
}

module.exports = { migrer };

if (require.main === module) {
  require("dotenv").config({ path: path.join(__dirname, "../.env") });
  const mongoose = require("mongoose");
  const Employe = require("../models/Employe");
  const { televerserBuffer } = require("../services/photoStorage");
  const appliquer = process.argv.includes("--appliquer");

  (async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log(appliquer ? "MIGRATION RÉELLE" : "SIMULATION (ajouter --appliquer pour migrer vraiment)");
    const bilan = await migrer({ Employe, televerserBuffer, dossierUploads: path.join(__dirname, "../uploads"), appliquer });
    console.log(`\nDéjà sur Cloudinary : ${bilan.dejaSurCloudinary}`);
    console.log(appliquer ? `Migrées : ${bilan.migrees}` : `À migrer : ${bilan.aMigrer}`);
    console.log(`Introuvables sur cette machine : ${bilan.introuvables.length}`);
    bilan.introuvables.forEach((p) => console.log(`  ✗ ${p.matricule} (${p.nom}) — ${p.photo}`));
    await mongoose.disconnect();
  })().catch((e) => { console.error("Erreur :", e.message); process.exit(1); });
}