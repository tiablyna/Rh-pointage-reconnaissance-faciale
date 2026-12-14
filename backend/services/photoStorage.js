// services/photoStorage.js
//
// v1.5.1 — Stockage des photos d'employés sur Cloudinary.
//
// Pourquoi : le disque de l'hébergeur gratuit est éphémère, les fichiers
// déposés dans uploads/ disparaissent à chaque redéploiement ou redémarrage.
// En base, un employé garde désormais l'URL HTTPS permanente de chaque photo.
// Les anciennes photos (simple nom de fichier local) restent lisibles et
// supprimables : voir supprimerPhotos().
const fs = require("fs");
const path = require("path");
const cloudinary = require("../config/cloudinary");

const DOSSIER_EMPLOYES = process.env.CLOUDINARY_FOLDER || "rhpointage/employes";

const estUrl = (valeur) => /^https?:\/\//i.test(valeur || "");

function verifierConfiguration() {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  if (!cloud_name || !api_key || !api_secret) {
    throw new Error(
      "Stockage des photos non configuré : renseigner CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET.",
    );
  }
}

// Envoie un fichier (Buffer) vers Cloudinary et renvoie son URL HTTPS permanente.
async function televerserBuffer(buffer, { dossier = DOSSIER_EMPLOYES } = {}) {
  verifierConfiguration();
  return new Promise((resolve, reject) => {
    const flux = cloudinary.uploader.upload_stream(
      { folder: dossier, resource_type: "image" },
      (erreur, resultat) => {
        if (!erreur) return resolve(resultat.secure_url);
        // Le SDK rejette avec un simple objet { message, http_code } : on en fait une vraie Error.
        reject(erreur instanceof Error ? erreur : new Error(erreur.message || "Échec de l'envoi de la photo vers Cloudinary"));
      },
    );
    flux.end(buffer);
  });
}

// Envoie plusieurs fichiers multer (chacun avec un .buffer). Les URLs reviennent
// dans le même ordre. Si un envoi échoue, ceux qui ont réussi sont supprimés :
// tout ou rien.
async function televerserPhotos(fichiers, options) {
  if (!fichiers || fichiers.length === 0) return [];
  const resultats = await Promise.allSettled(
    fichiers.map((f) => televerserBuffer(f.buffer, options)),
  );
  const urls = resultats.filter((r) => r.status === "fulfilled").map((r) => r.value);
  const echec = resultats.find((r) => r.status === "rejected");
  if (echec) {
    await supprimerPhotos(urls);
    throw echec.reason;
  }
  return urls;
}

// https://res.cloudinary.com/<cloud>/image/upload/v1700000000/rhpointage/employes/abc123.jpg
//   → "rhpointage/employes/abc123"
function publicIdDepuisUrl(url) {
  const m = /\/upload\/(?:v\d+\/)?(.+)\.[A-Za-z0-9]+(?:\?.*)?$/.exec(url || "");
  return m ? decodeURIComponent(m[1]) : null;
}

// Supprime des photos, qu'elles soient sur Cloudinary (URL) ou anciennes et
// locales (nom de fichier dans uploads/). Ne lève jamais d'erreur : une photo
// impossible à supprimer est simplement journalisée.
async function supprimerPhotos(photos) {
  const liste = (photos || []).filter(Boolean);
  await Promise.allSettled(
    liste.map(async (photo) => {
      try {
        if (estUrl(photo)) {
          if (!/res\.cloudinary\.com/.test(photo)) return; // pas à nous
          const publicId = publicIdDepuisUrl(photo);
          if (publicId) {
            await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
          }
        } else {
          const chemin = path.join(__dirname, "../uploads", path.basename(photo));
          if (fs.existsSync(chemin)) fs.unlinkSync(chemin);
        }
      } catch (erreur) {
        console.error("Suppression de photo impossible :", photo, erreur.message || erreur);
      }
    }),
  );
}

module.exports = { televerserBuffer, televerserPhotos, supprimerPhotos, publicIdDepuisUrl, estUrl };