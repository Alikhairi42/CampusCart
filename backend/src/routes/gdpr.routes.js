const express = require("express");
const router = express.Router();
const gdprController = require("../controllers/gdpr.controller");
const verifyToken = require("../middleware/auth");

router.get("/export", verifyToken, gdprController.Exportdata);

module.exports = router;