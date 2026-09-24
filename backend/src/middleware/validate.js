const validate = (schema) => (req, res, next) => {
  try {
    schema.parse(req.body);
    next();
  } catch (error) {
    let formattedErrors = [];

    if (error.errors) {
      formattedErrors = error.errors.map(err => {
        return {
          field: err.path.join(".") || "root",
          message: err.message
        };
      });
    } else {
      formattedErrors = [{ field: "root", message: error.message }];
    }

    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: formattedErrors,
      },
    });
  }
};

module.exports = validate;