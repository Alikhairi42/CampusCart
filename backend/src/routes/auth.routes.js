const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const { verifyToken } = require("../middleware/auth");
const validate = require("../middleware/validate");
const loginRateLimiter = require("../middleware/rateLimit");
const {
  registerSchema,
  loginSchema,
} = require("../validators/auth.validator");

//===============this is ali's part===========================================

router.post("/register", validate(registerSchema, "body"), authController.register);
router.post("/login", loginRateLimiter, validate(loginSchema, "body"), authController.login);
router.get("/me", verifyToken, authController.getMe);
router.post("/logout", verifyToken,authController.logout)

module.exports = router;