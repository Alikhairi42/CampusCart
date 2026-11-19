const multer = require("multer");


const errorHandler = (err, req, res, next) => {
  
  let statusCode = err.statusCode || 500;
  let code = err.code || "SERVER_ERROR";
  let message = err.message || "Something went wrong";

  if (err instanceof multer.MulterError)
  {
    statusCode = 400;
  }
  res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
};

module.exports = errorHandler;