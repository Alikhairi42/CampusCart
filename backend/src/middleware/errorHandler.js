const multer = require("multer");
const AppError = require("../utils/AppError");
//===============this is salah's part===========================================
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let code = "INTERNAL_SERVER_ERROR";
  let message = "An unexpected error occurred. Please try again.";

  const isSafe =
    (err instanceof AppError && err.statusCode >= 400 && err.statusCode < 500) ||
    (err.statusCode === 503 && err.code === "EMAIL_DELIVERY_FAILED"); // these errors are safe to expose to the client since we want to inform the user that the email delivery failed and they should try again later

  if (err.type === "entity.parse.failed") // this case handles invalid JSON in the request body returned by express.json() middleware
    {                                       // original message : "message":"An unexpected error occurred. Please try again."
      statusCode = 400;
      code = "INVALID_JSON";
      message = "Request body contains invalid JSON.";
  }
  else if (err.type === "entity.too.large") { // this case handles request body size limit exceeded returned by express.json() middleware
    statusCode = 413;                         // original message : "message":"An unexpected error occurred. Please try again."
    code = "PAYLOAD_TOO_LARGE";
    message = "Request body exceeds the size limit.";
  } 
  else if (isSafe) { // these errors are safe to expose to the client
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (err instanceof multer.MulterError) { // these errors are thrown by multer when file upload fails 
    statusCode = 400;
    code = err.code;
    message = err.message;
  }
  res.status(statusCode).json({
    success: false,
    message,
    error: { code, message },
  });
};

module.exports = errorHandler;
