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
router.get("/me/friends",  verifyToken, userController.getFriends);
router.get("/:id/friends", verifyToken, validate(verifyUuid,"params"), userController.getFriends);

module.exports = router;
