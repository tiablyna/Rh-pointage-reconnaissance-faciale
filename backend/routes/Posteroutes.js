const express = require("express");
const router  = express.Router();
const { getAllPostes, getPosteById, creerPoste, modifierPoste, supprimerPoste } = require("../controllers/Postecontroller");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

// Droits (v1.5) : lecture ouverte à tout employé dont le compte existe (données de référence), écriture réservée à l'admin.
const ADMIN = ["admin"];

router.get("/",      verifyToken, autoriser(), getAllPostes);
router.get("/:id",   verifyToken, autoriser(), getPosteById);
router.post("/",     verifyToken, autoriser(ADMIN), creerPoste);
router.put("/:id",   verifyToken, autoriser(ADMIN), modifierPoste);
router.delete("/:id",verifyToken, autoriser(ADMIN), supprimerPoste);

module.exports = router;