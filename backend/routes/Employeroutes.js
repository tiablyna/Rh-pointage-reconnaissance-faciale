const express = require("express");
const router  = express.Router();
const multer  = require("multer");
const path    = require("path");
const {
  getAllEmployes,
  getEmployeById,
  getCarriereEmploye,
  getPlanningEmploye,
  creerEmploye,
  gererCarriere,
  modifierEmploye,
  supprimerEmploye,
  importerEmployes,
} = require("../controllers/Employecontroller");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");
const {voirPhoto} = require("../controllers/photosController");
// Droits d'accès (v1.5) :
//   - écriture (création, modification, suppression, carrière, import) : admin uniquement ;
//   - liste complète : admin uniquement ;
//   - fiche, carrière, planning : admin, ou l'employé concerné lui-même.
// Le garde (autoriser) passe AVANT multer : un utilisateur non autorisé ne peut
// pas déposer de fichiers sur le disque du serveur.
const ADMIN = ["admin"];
const adminOuSoi = (param = "id") => autoriser(ADMIN, { soiMeme: param });

// ─── MULTER CONFIG — photos classiques (création / modification) ──────────────
// v1.5.1 : photos gardées en MÉMOIRE. Rien n'est écrit sur le disque du serveur
// (éphémère chez l'hébergeur) : le contrôleur les envoie vers Cloudinary une fois
// les validations passées (voir services/photoStorage.js).
const uploadPhotos = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const types = /jpeg|jpg|png|webp/;
    if (types.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error("Seules les images sont acceptées"));
  },
});

// ─── MULTER CONFIG — import Excel + ZIP ──────────────────────────────────────
// On accepte deux champs distincts : "excel" (fichier .xlsx) et "zip" (fichier .zip)
const storageImport = multer.diskStorage({
  destination: (req, file, cb) => {
    const fs   = require("fs");
    const dir  = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, "import_" + unique + path.extname(file.originalname));
  },
});
const uploadImport = multer({
  storage: storageImport,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB pour le ZIP
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if ([".xlsx", ".xls", ".zip"].includes(ext)) cb(null, true);
    else cb(new Error("Seuls les fichiers .xlsx, .xls et .zip sont acceptés"));
  },
});

// ─── ROUTES ───────────────────────────────────────────────────────────────────
router.get("/",                    verifyToken, autoriser(ADMIN), getAllEmployes);
router.get("/:id",                 verifyToken, adminOuSoi(), getEmployeById);
router.get("/:id/carriere",        verifyToken, adminOuSoi(), getCarriereEmploye);
router.get("/:id/planning",        verifyToken, adminOuSoi(), getPlanningEmploye);

router.post("/",                   verifyToken, autoriser(ADMIN), uploadPhotos.array("photos", 10), creerEmploye);
router.put("/:id",                 verifyToken, autoriser(ADMIN), uploadPhotos.array("photos", 10), modifierEmploye);
router.delete("/:id",              verifyToken, autoriser(ADMIN), supprimerEmploye);
router.post("/:id/carriere",       verifyToken, autoriser(ADMIN), gererCarriere);
router.get("/:id/photos/:index", verifyToken, adminOuSoi(), voirPhoto);

// Import en masse : POST /api/employes/import
// Body multipart : champ "excel" (.xlsx) + champ "zip" (.zip)
router.post("/import/masse",       verifyToken, autoriser(ADMIN),
  uploadImport.fields([
    { name: "excel", maxCount: 1 },
    { name: "zip",   maxCount: 1 },
  ]),
  importerEmployes
);

router.get("/calendrier/:employeId", verifyToken, adminOuSoi("employeId"), (req, res) => {
  req.params.id = req.params.employeId;
  req.query.format = "calendrier";
  return getPlanningEmploye(req, res);
});

router.get("/:id/photos/:index", verifyToken, adminOuSoi(), voirPhoto);

module.exports = router;