const express = require("express");
const router = express.Router();
const { getStats } = require("../controllers/dashboardController");
const { verifyToken, autoriser } = require("../middleware/authMiddleware");

// GET /api/dashboard/stats — admin uniquement
router.get("/stats", verifyToken, autoriser(["admin"]), getStats);

module.exports = router;