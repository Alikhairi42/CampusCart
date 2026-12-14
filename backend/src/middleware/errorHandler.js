const multer = require("multer");
const AppError = require("../utils/AppError");
//===============this is salah's part===========================================
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "An unexpected error occurred. Please try again.";

  const isSafe =
    (err instanceof AppError && err.statusCode >= 400 && err.statusCode < 500) ||
    (err.statusCode === 503 && err.code === "EMAIL_DELIVERY_FAILED");

  if (err.type === "entity.parse.failed") {
    statusCode = 400;
    code = "INVALID_JSON";
    message = "Request body contains invalid JSON.";
  } else if (err.type === "entity.too.large") {
    statusCode = 413;
    code = "PAYLOAD_TOO_LARGE";
    message = "Request body exceeds the size limit.";
  } else if (isSafe) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    code = err.code;
    message = err.message;
  } else if (err.code === "P2002") {
    statusCode = 409;
    code = "CONFLICT";
    message = "A record with this value already exists.";
  } else if (err.code === "P2025") {
    statusCode = 404;
    code = "NOT_FOUND";
    message = "Requested resource was not found.";
  }
  if (statusCode >= 500) {
    console.error(`[${req.method} ${req.path}]`, err);
  }
  res.status(statusCode).json({
    success: false,
    message,
    error: { code, message },
  });
};

module.exports = errorHandler;
