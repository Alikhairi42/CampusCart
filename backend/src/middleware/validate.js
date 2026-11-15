const { z } = require("zod")

const validate = (schema, source="body") => (req, res, next) => {
  try {
    schema.parse(req[source]);
    next();
  } catch (error) {
    if(error instanceof z.ZodError){
      return res.status(400).json({
        success: false,
        error :{
          code: "VALIDATION_ERROR",
          message: "Invalid input",
          details: error.flatten().fieldErrors,
        },
      });
    }
    next(error);
}
}

module.exports = validate;