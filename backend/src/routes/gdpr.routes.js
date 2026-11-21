const express = require("express");
const router = express.Router();
const {verifyToken} = require("../middleware/auth");
const gdprController = require("../controllers/gdpr.controller");

router.get("/consent", verifyToken, gdprController.GetConsent);
router.get("/export", verifyToken, gdprController.Exportdata);
router.delete("/delete", verifyToken, gdprController.DeleteAccount)

module.exports = router;