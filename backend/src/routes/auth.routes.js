const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const {verifyToken , verify2FAToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  registerSchema,
  loginSchema,
  twoFactorCodeSchema,
  disableTwoFactorSchema,
} = require("../validators/auth.validator");

//===============this is ali's part===========================================

router.post("/register", validate(registerSchema, "body"), authController.register);
router.post("/login", validate(loginSchema, "body"), authController.login);
router.get("/me", verifyToken, authController.getMe);
router.post("/logout", verifyToken,authController.logout)
router.get("/2fa/generate", verifyToken, authController.generate2FA)
router.post("/2fa/enable", verifyToken, validate(twoFactorCodeSchema, "body"), authController.enable2FA)
router.post("/2fa/verify-login", verify2FAToken, validate(twoFactorCodeSchema, "body"), authController.verify_2fa_login)
router.post("/2fa/disable", verifyToken, validate(disableTwoFactorSchema, "body"), authController.disable2FA)

module.exports = router;