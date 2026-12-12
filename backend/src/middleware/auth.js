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
    if (decoded.purpose && decoded.purpose !== "ACCESS") {
      return next(new AppError("Invalid authentication token", 401, "INVALID_TOKEN"));
    }
    req.user = decoded;
    next();

  } catch (error) {
    console.error(error);
    return next(new AppError("Invalid or expired authentication token", 401, "INVALID_TOKEN"));
  };
}


module.exports = { verifyToken };
