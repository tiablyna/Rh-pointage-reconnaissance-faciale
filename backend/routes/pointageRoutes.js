const express = require("express");
const router = express.Router();
const { getPointagesRecents, getAssiduite } = require("../controllers/pointageController");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

// Vues d'ensemble du pointage : admin uniquement (les chefs de service et de
// département y accéderont, limités à leur périmètre, avec les modules RH).

// GET /api/pointages?limit=20
router.get("/", verifyToken, autoriser(["admin"]), getPointagesRecents);

// GET /api/pointages/assiduite?mois=10&annee=2026
router.get("/assiduite", verifyToken, autoriser(["admin"]), getAssiduite);

module.exports = router;