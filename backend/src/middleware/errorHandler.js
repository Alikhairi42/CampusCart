const multer = require("multer");


const errorHandler = (err, req, res, next) => {
  
  let statusCode = err.statusCode || 500;
  let code = err.code || "SERVER_ERROR";
  let message = err.message || "An unexpected error occurred. Please try again.";

  if (err instanceof multer.MulterError)
  {
    statusCode = 400;
    message = err.message || "File upload error";
  }
  res.status(statusCode).json({
    success: false,
    message,
    error: { code, message },
  });
};

module.exports = errorHandler;