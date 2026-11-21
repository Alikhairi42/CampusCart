const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const {verifyToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const { verifyUuid , updatePofile} = require("../validators/auth.validator");

//===============this is ali's part===========================================
router.get("/:id", validate(verifyUuid,"params"), userController.getPublicProfile);
router.put("/me", verifyToken, validate(updatePofile,"body"),userController.updateMyProfile);


module.exports = router;
