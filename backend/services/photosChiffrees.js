// Mêmes noms que photoStorage : seul l'import du contrôleur change.
const crypto = require("crypto");
const cloudinary = require("cloudinary").v2;
const ancien = require("./photoStorage");
const { chiffrer, dechiffrer, chiffrerVecteur } = require("./chiffrement");

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const estChiffree = (url) => url.startsWith("http") && url.endsWith(".enc");

const envoyer = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { resource_type: "raw", public_id: `employes_chiffres/${crypto.randomUUID()}.enc` },
        (err, res) => (err ? reject(err) : resolve(res.secure_url))
      )
      .end(chiffrer(buffer, "photo"));
  });

async function supprimerPhotos(urls = []) {
  for (const url of urls.filter(estChiffree)) {
    const id = url.slice(url.indexOf("employes_chiffres/"));
    await cloudinary.uploader.destroy(id, { resource_type: "raw" }).catch(console.error);
  }
  const autres = urls.filter((u) => !estChiffree(u));
  if (autres.length) await ancien.supprimerPhotos(autres);
}

async function televerserPhotos(fichiers) {
  const urls = [];
  try {
    for (const f of fichiers) urls.push(await envoyer(f.buffer));
    return urls;
  } catch (e) {
    await supprimerPhotos(urls);
    throw e;
  }
}

async function lireImage(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Photo illisible (${r.status})`);
  const buffer = Buffer.from(await r.arrayBuffer());
  return estChiffree(url) ? dechiffrer(buffer, "photo") : buffer;
}

// Calcule les empreintes à partir des photos de la fiche, puis les chiffre.
// Ne fait jamais échouer l'enregistrement : renvoie le nombre d'empreintes.
async function regenererEncodages(employe) {
  try {
    const encodages = [];
    for (const [i, url] of employe.photo.entries()) {
      if (!url.startsWith("http")) continue;
      const fd = new FormData();
      fd.append("photo", new Blob([await lireImage(url)]), "photo.jpg");
      const r = await fetch(`${process.env.PYTHON_URL}/encoder`, { method: "POST", body: fd });
      if (r.status === 422) continue; // aucun visage sur cette photo
      if (!r.ok) throw new Error(`Service facial : ${r.status}`);
      const { embedding } = await r.json();
      encodages.push({
        photo_source: `photo-${i + 1}`,
        encodage_chiffre: chiffrerVecteur(embedding, employe._id),
      });
    }
    await employe.constructor.updateOne({ _id: employe._id }, { $set: { encodages_faciaux: encodages } });
    return encodages.length;
  } catch (e) {
    console.error(`Encodage ${employe.matricule} :`, e.message);
    return 0;
  }
}

module.exports = { televerserPhotos, supprimerPhotos, lireImage, regenererEncodages };
