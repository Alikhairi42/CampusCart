const validate = (schema, source = "body") => (req, res, next) => {
  const result = schema.safeParse(req[source]);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: result.error.flatten().fieldErrors,
      },
    });
  }

  req[source] = result.data;
  next();
};

module.exports = validate;