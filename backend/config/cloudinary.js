// config/cloudinary.js
//
// v1.5.1 — Configuration du stockage externe des photos (Cloudinary).
// Variables d'environnement (dans backend/.env et sur Render) :
//   CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET
// (ou la variable unique CLOUDINARY_URL fournie par le tableau de bord Cloudinary).
const cloudinary = require("cloudinary").v2;

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

if (CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET) {
  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  // Laisse le SDK lire CLOUDINARY_URL s'il est défini.
  cloudinary.config({ secure: true });
}

module.exports = cloudinary;