const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const verifyToken = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return next(new AppError("No token provided", 401, "NO_TOKEN"));  
  }

  try {

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("decode : ",decoded);
    req.user = decoded;
    next();

  } catch (error) { 
    return next(new AppError("Invalid or expired token", 401, "INVALID_TOKEN"));
  };
}

module.exports = {verifyToken};