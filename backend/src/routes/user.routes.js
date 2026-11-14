const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const {verifyToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const { verifyUuid } = require("../validators/auth.validator");

//===============this is ali's part===========================================
router.get("/:id", userController.getPublicProfile);
router.put("/me", verifyToken, userController.updateMyProfile);

//======================================this is salah's part==================
router.get("/:id/friends", verifyToken, validate(verifyUuid,"params"), userController.getfriends);

module.exports = router;
