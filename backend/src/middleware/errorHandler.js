const errorHandler = (err, req, res, next) => {

  if (err.name === "MulterError") {
    err.statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    if (err.code === "LIMIT_FILE_SIZE") err.message = "Image must be under 5 MB";
  }

  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      code: err.code || "SERVER_ERROR",
      message: err.message || "Something went wrong",
    },
  });
};

module.exports = errorHandler;
