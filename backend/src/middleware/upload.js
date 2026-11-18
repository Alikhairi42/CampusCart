const multer = require("multer");
const path = require("path");
const fs = require("fs/promises");

const Storage = multer.diskStorage({
  destination : (req, file, cb) =>{
    cb(null, "/app/uploads/");
  }
})

const upload = multer({
   storage: Storage,
  limits :{
    fileSize : 5 * 1024 * 1024,
    files: 6
  },
  fileFilter : (req, file, cb) =>{
    const allowedTyeps = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTyeps.includes(file.mimetype))
    {
      const error = new Error("Only JPG, PNG and WEBP imagea re allowed"); 
      error.statusCode = 400;
      return cb(error);
    }
    cb(null , true);
  }
});

module.exports = upload;