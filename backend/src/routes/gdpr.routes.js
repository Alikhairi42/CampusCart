const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const gdprController = require("../controllers/gdpr.controller");

router.get("/export", verifyToken, gdprController.Exportdata);


router.delete("/delete", verifyToken, gdprController.DeleteAccount);
router.get("/confirm-delete", gdprController.confirmDeletePage);
router.post("/confirm-delete", gdprController.confirmDelete);

module.exports = router;
