const express = require("express");
const router  = express.Router();
const { getAllHoraires, getHoraireById, creerHoraire, modifierHoraire, supprimerHoraire } = require("../controllers/Horairecontroller");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

// Droits (v1.5) : lecture ouverte à tout employé dont le compte existe (données de référence), écriture réservée à l'admin.
const ADMIN = ["admin"];

router.get("/",      verifyToken, autoriser(), getAllHoraires);
router.get("/:id",   verifyToken, autoriser(), getHoraireById);
router.post("/",     verifyToken, autoriser(ADMIN), creerHoraire);
router.put("/:id",   verifyToken, autoriser(ADMIN), modifierHoraire);
router.delete("/:id",verifyToken, autoriser(ADMIN), supprimerHoraire);

module.exports = router;