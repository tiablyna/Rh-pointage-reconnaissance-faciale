require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Adaptez les noms si votre .env en utilise d'autres
if (!process.env.CLOUDINARY_URL) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

(async () => {
  const { cloud_name, api_key, api_secret } = cloudinary.config();
  const timestamp = Math.floor(Date.now() / 1000);
  const body = new FormData();
  body.append('file', 'data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==');
  body.append('api_key', api_key);
  body.append('timestamp', timestamp);
  body.append('signature', cloudinary.utils.api_sign_request({ timestamp }, api_secret));

  const r = await fetch(`https://api.cloudinary.com/v1_1/${cloud_name}/image/upload`, { method: 'POST', body });
  console.log(r.status, r.headers.get('x-cld-error'));
  console.log(await r.text());
})().catch(console.error);