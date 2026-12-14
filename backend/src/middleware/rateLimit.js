const { rateLimit } = require("express-rate-limit");
//===============this is ali's part===========================================
module.exports = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    error: { code: "RATE_LIMITED", message: "Too many attempts" }
  }
});