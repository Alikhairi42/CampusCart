const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const {verifyToken} = require("../middleware/auth");

router.get("/:id", userController.getPublicProfile);
router.put("/me", verifyToken, userController.updateMyProfile);

module.exports = router;
