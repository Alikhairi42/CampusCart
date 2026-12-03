const deleteUploadedFiles = require("../utils/deleteUploadedFiles");

const validate = (schema, source = "body") => async  (req, res, next) => {
  const result = schema.safeParse(req[source]);
  try
  {
      if (!result.success) {
      await deleteUploadedFiles(req.files || req.file);
      const fieldErrors = result.error.flatten().fieldErrors;
      const firstErrorMessage = Object.values(fieldErrors).flat()[0] || "Please check your input data";
      return res.status(400).json({
        success: false,
        message: firstErrorMessage,
        error: {
          code: "VALIDATION_ERROR",
          message: firstErrorMessage,
          details: fieldErrors,
        },
      });
    }
      req[source] = result.data;
      next();
    }
    catch (error) {
      next(error);
    }
};
  
module.exports = validate;