const express = require("express");
const router = express.Router();

const userController = require("../controllers/user.controller");
const {verifyToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const { verifyUuid , updatePofile} = require("../validators/auth.validator");
const {upload, validateFileType} = require("../middleware/upload");

//===============this is ali's part and Salah add upload.single ===========================================
router.get("/:id", validate(verifyUuid,"params"), userController.getPublicProfile);
router.put("/me", verifyToken, upload.single("avatar") , validateFileType ,validate(updatePofile,"body"),userController.updateMyProfile);
router.put("/me/avatar", verifyToken, upload.single("avatar") , validateFileType ,validate(updatePofile,"body"),userController.updateMyProfile);
module.exports = router;
