// node scripts/chiffrerDonnees.js            → simulation
// node scripts/chiffrerDonnees.js --appliquer
require("dotenv").config();
const mongoose = require("mongoose");
const Employe = require("../models/Employe");
const { televerserPhotos, supprimerPhotos, lireImage, regenererEncodages } = require("../services/photosChiffrees");
const { chiffrerVecteur } = require("../services/chiffrement");

(async () => {
  const appliquer = process.argv.includes("--appliquer");
  await mongoose.connect(process.env.MONGODB_URI);
  for (const brut of await Employe.find().lean()) {
    const enClair = (url) => url.startsWith("http") && !url.endsWith(".enc");
    const anciennes = (brut.photo || []).filter(enClair);
    console.log(`${brut.matricule} : ${anciennes.length} photo(s) à chiffrer`);
    if (!appliquer) continue;
    try {
      const photo = [];
      for (const url of brut.photo || []) {
        if (!enClair(url)) { photo.push(url); continue; }
        const [nouvelle] = await televerserPhotos([{ buffer: await lireImage(url) }]);
        photo.push(nouvelle);
      }
      await Employe.updateOne({ _id: brut._id }, { $set: { photo } });
      await supprimerPhotos(anciennes);

      // Les comptes de démo n'ont pas de photo : on chiffre leurs empreintes existantes
      if (brut.est_test) {
        const encodages = (brut.encodages_faciaux || []).map((e) =>
          e.encodage_chiffre ? e : {
            photo_source: e.photo_source,
            encodage_chiffre: chiffrerVecteur(e.encodage, brut._id),
          });
        await Employe.updateOne({ _id: brut._id }, { $set: { encodages_faciaux: encodages } });
      } else {
        const n = await regenererEncodages(await Employe.findById(brut._id));
        console.log(`  → ${n} empreinte(s)`);
      }
    } catch (e) {
      console.error(`  échec : ${e.message}`);
    }
  }
  await mongoose.disconnect();
})();
