const errorHandler = (err, req, res, next) => {
  
  let statusCode = err.statusCode || 500;
  let code = err.code || "SERVER_ERROR";
  let message = err.message || "Something went wrong";


  res.status(statusCode).json({
    success: false,
    error: { code, message },
  });
};

module.exports = errorHandler;