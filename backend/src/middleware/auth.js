const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

//===============this is ali's part===========================================
const verifyToken = (req, res, next) => {
  
  const token = req.cookies.token;
  if (!token) {
    return next(new AppError("Authentication token is required", 401, "NO_TOKEN"));  
  }

  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose === "2FA_LOGIN") {
      return next(new AppError("Invalid authentication token", 401, "INVALID_TOKEN"));
    }
    req.user = decoded;
    next();

  } catch (error) { 
    return next(new AppError("Invalid or expired authentication token", 401, "INVALID_TOKEN"));
  };
}


const verify2FAToken = (req, res, next) => {
  const token = req.cookies["2fa_token"];

  if (!token) {
    return next(new AppError("Two-factor authentication token is required", 401, "NO_2FA_TOKEN"));  
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose !== "2FA_LOGIN") {
      return next(new AppError("Invalid two-factor authentication token", 401, "INVALID_2FA_TOKEN"));
    }
    req.user = decoded;
    next();
  } catch (error) { 
    return next(new AppError("Invalid or expired two-factor authentication token", 401, "INVALID_2FA_TOKEN"));
  };
}

module.exports = { verifyToken, verify2FAToken }; 
