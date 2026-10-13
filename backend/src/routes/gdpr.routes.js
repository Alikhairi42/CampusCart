const express = require("express");
const router = express.Router();
const {Exportdata} = require("../controllers/gdpr.controller");
const {verifyToken} = require("../middleware/auth");

router.get("/export", verifyToken, Exportdata);

module.exports = router;