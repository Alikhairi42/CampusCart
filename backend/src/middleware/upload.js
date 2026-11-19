const multer = require("multer");
const path = require("path");
const fs = require("fs/promises");

const upload_path = path.join(__dirname, "../../uploads");

fs.mkdirSync(upload_path, { recursive: true });
const Storage = multer.diskStorage({
  destination : (req, file, cb) =>{
    cb(null, upload_path);
  }
})

const upload = multer({
   storage: Storage,
  limits :{
    fileSize : 5 * 1024 * 1024,
    files: 6
  },
  fileFilter : (req, file, cb) =>{
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.mimetype))
    {
      const error = new Error("Only JPG, PNG and WEBP images are allowed"); 
      error.statusCode = 400;
      return cb(error);
    }
    cb(null , true);
  }
});

module.exports = upload;