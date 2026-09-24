const rateLimiter = require("express-rate-limit");

const loginLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: {
      success: false,
    error: { code: "TOO_MANY_ATTEMPTS", message: "Too many login attempts, try again later" },
  },
  standardHeaders: true, //active in headers (RateLimit-Limit .. simo(react))
  legacyHeaders: false, // dective old 
});
module.exports = { loginLimiter };

