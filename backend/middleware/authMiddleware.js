// middleware/authMiddleware.js
//
// v1.1 : verifyToken — vérifie le JWT.
// v1.5 : autoriser   — contrôle d'accès par rôle, appliqué route par route.

const jwt = require("jsonwebtoken");
const Employe = require("../models/Employe");

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Accès refusé, token manquant" });
  }
  try {
    const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: "Token invalide" });
  }
};

// Contrôle d'accès par rôle — à placer APRÈS verifyToken.
//
//   autoriser(["admin"])                     → admin uniquement
//   autoriser(["admin"], { soiMeme: "id" })  → admin, ou l'employé concerné lui-même
//                                              (req.params.id === son propre id)
//   autoriser()                              → tout employé dont le compte existe encore,
//                                              quel que soit son rôle
//
// Le rôle est relu en base à chaque appel plutôt que lu dans le token : un
// compte supprimé ou rétrogradé perd ses droits immédiatement, et non à
// l'expiration du token (24 h).
const autoriser = (rolesAutorises = null, { soiMeme } = {}) => async (req, res, next) => {
  try {
    const employe = await Employe.findById(req.user.id).select("role");
    if (!employe) {
      // Compte supprimé : on répond comme pour un token invalide, ce qui
      // déconnecte automatiquement le frontend (intercepteur de api.js).
      return res.status(403).json({ message: "Token invalide" });
    }
    req.user.role = employe.role;

    const roleAutorise = !rolesAutorises || rolesAutorises.includes(employe.role);
    const estSoiMeme = Boolean(soiMeme) && String(req.params[soiMeme]) === String(req.user.id);
    if (roleAutorise || estSoiMeme) return next();

    return res.status(403).json({ message: "Accès refusé : droits insuffisants pour cette action" });
  } catch (error) {
    console.error("Erreur autoriser:", error);
    return res.status(500).json({ message: "Erreur serveur lors de la vérification des droits" });
  }
};

module.exports = { verifyToken, autoriser };