const express = require("express");
const router = express.Router();
const { creerEmployeTest, enregistrerEmbeddingsTest } = require("../controllers/demoController");

// Volontairement SANS verifyToken : un visiteur du portfolio n'est pas connecté.
// v1.5.1 : plus d'envoi de photos ici. Les visages des visiteurs ne sont ni
// transmis au backend ni conservés ; seules les empreintes calculées par le
// service de reconnaissance sont enregistrées (voir demoController).
router.post("/employe-test", creerEmployeTest);
router.patch("/employe-test/:id/embeddings", enregistrerEmbeddingsTest);

module.exports = router;