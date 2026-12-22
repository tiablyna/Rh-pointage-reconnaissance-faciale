// AES-256-GCM. Format : IV (12 o) | tag (16 o) | données chiffrées.
const crypto = require("crypto");

function cle() {
  const k = Buffer.from(process.env.FACE_KEY || "", "hex");
  if (k.length !== 32) throw new Error("FACE_KEY doit contenir 64 caractères hexadécimaux");
  return k;
}

// aad : contexte lié au chiffré (ex. id employé), pour empêcher de le recopier ailleurs
function chiffrer(donnees, aad) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", cle(), iv);
  c.setAAD(Buffer.from(String(aad)));
  const chiffre = Buffer.concat([c.update(donnees), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), chiffre]);
}

function dechiffrer(paquet, aad) {
  const d = crypto.createDecipheriv("aes-256-gcm", cle(), paquet.subarray(0, 12), { authTagLength: 16 });
  d.setAAD(Buffer.from(String(aad)));
  d.setAuthTag(paquet.subarray(12, 28));
  return Buffer.concat([d.update(paquet.subarray(28)), d.final()]);
}

const chiffrerVecteur = (vecteur, employeId) =>
  chiffrer(Buffer.from(JSON.stringify(vecteur)), employeId).toString("base64");

module.exports = { chiffrer, dechiffrer, chiffrerVecteur };
