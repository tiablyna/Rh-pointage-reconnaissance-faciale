const express = require("express");
const multer = require("multer");
const router = express.Router();
const { getPointagesRecents, getAssiduite } = require("../controllers/pointageController");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

const photo = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

// GET /api/pointages?limit=20
router.get("/", verifyToken, autoriser(["admin"]), getPointagesRecents);

// GET /api/pointages/assiduite?mois=10&annee=2026
router.get("/assiduite", verifyToken, autoriser(["admin"]), getAssiduite);

// POST /api/pointages/employe/:id : pointage depuis « Mon profil », pour soi-même
router.post("/employe/:id", verifyToken, autoriser([], { soiMeme: "id" }), photo.single("photo"),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: "Photo manquante" });
      const fd = new FormData();
      fd.append("photo", new Blob([req.file.buffer]), "pointage.jpg");
      fd.append("type", req.body.type);
      fd.append("employe_id", req.params.id);
      const r = await fetch(`${process.env.PYTHON_URL}/reconnaitre`, {
        method: "POST", headers: { "X-Cle-Borne": process.env.CLE_BORNE }, body: fd,
      });
      res.status(r.status).json(await r.json());
    } catch (e) {
      console.error(e);
      res.status(502).json({ message: "Service facial indisponible" });
    }
  });

module.exports = router;