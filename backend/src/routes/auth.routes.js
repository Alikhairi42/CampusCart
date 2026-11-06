const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const {verifyToken} = require("../middleware/auth");
const validate = require("../middleware/validate");
const { loginLimiter } = require("../middleware/rateLimiter");
const { registerSchema, loginSchema } = require("../validators/auth.validator");

router.post("/register", validate(registerSchema, "body"), authController.register);
router.post("/login", loginLimiter, validate(loginSchema, "body"), authController.login);
router.get("/me", verifyToken, authController.getMe);

module.exports = router;