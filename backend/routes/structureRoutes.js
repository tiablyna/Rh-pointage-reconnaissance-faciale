const express = require("express");
const router  = express.Router();
const { getAllStructures, getStructureById, creerStructure, modifierStructure, supprimerStructure } = require("../controllers/structureController");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

// Droits (v1.5) : lecture ouverte à tout employé dont le compte existe (données de référence), écriture réservée à l'admin.
const ADMIN = ["admin"];

router.get("/",      verifyToken, autoriser(), getAllStructures);
router.get("/:id",   verifyToken, autoriser(), getStructureById);
router.post("/",     verifyToken, autoriser(ADMIN), creerStructure);
router.put("/:id",   verifyToken, autoriser(ADMIN), modifierStructure);
router.delete("/:id",verifyToken, autoriser(ADMIN), supprimerStructure);

module.exports = router;