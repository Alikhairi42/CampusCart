const multer = require("multer");
const path = require("path");
const AppError = require("../utils/AppError");
const deleteUploadedFiles = require("../utils/deleteUploadedFiles");
const { fromFile } = require("file-type");

//===============================this is salah's part===========================================
const upload_path = path.join(__dirname, "../../uploads");
const Storage = multer.diskStorage({
  destination : upload_path
})
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
   storage: Storage,
  limits :{
    fileSize : 5 * 1024 * 1024,
    files: 6
  },
  fileFilter : (req, file, cb) =>{
    if (!allowedTypes.includes(file.mimetype))
    {
      return cb(new AppError(
        "Only JPG, PNG and WEBP images are allowed",
        400,
        "INVALID_IMAGE_TYPE"
      ));
    }
    cb(null , true);
  }
});


//  Validate actual image contents after Multer saves the files
const validateFileType = async (req, res, next) => {
  const files = req.files || (req.file ? [req.file] : []);

  try {
    for (const file of files) {
      const type = await fromFile(file.path);

      if (
        !type ||
        !allowedTypes.includes(type.mime) ||
        type.mime !== file.mimetype
      ) {
        throw new AppError(
          "Invalid image content",
          400,
          "INVALID_IMAGE_TYPE"
        );
      }
    }

    return next();
  } catch (error) {
    // Remove all files saved by this request if validation fails
     const cleanupErrors = await deleteUploadedFiles(req.files || req.file);
      for (const cleanupError of cleanupErrors) {
        console.error("Failed to delete uploaded file:", cleanupError);
      }
      return next(error);
    }
};


module.exports = {upload, validateFileType};