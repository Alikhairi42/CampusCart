const express = require("express");
const router = express.Router();
const authController = require("../controllers/friend.controller");
const { verifyToken } = require("../middleware/auth");

router.post("/requests", verifyToken, authController.sendRequest);

module.exports = router