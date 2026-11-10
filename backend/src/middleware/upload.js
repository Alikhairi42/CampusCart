const multer = require("multer");
const path = require("path");
const fs = require("fs/promises");
const crypto = require("crypto");

const uploadDir = path.join(__dirname, "../../uploads");

const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp"
];

// Check the actual image file type
const imageExtension = (buffer) => {
  if (buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )) {
    return ".png";
  }

  if (buffer.length >= 3 &&
      buffer[0] === 255 &&
      buffer[1] === 216 &&
      buffer[2] === 255) {
    return ".jpg";
  }

  if (buffer.length >= 12 &&
      buffer.toString("ascii", 0, 4) === "RIFF" &&
      buffer.toString("ascii", 8, 12) === "WEBP") {
    return ".webp";
  }

  return null;
};

// Configure Multer
const createUpload = (count) => {
  return multer({
    storage: multer.memoryStorage(),

    limits: {
      fileSize: 5 * 1024 * 1024,
      files: count,
      fields: 10
    },

    fileFilter: (req, file, cb) => {
      if (!allowedTypes.includes(file.mimetype)) {
        const error = new Error("Invalid image type");
        error.statusCode = 400;
        return cb(error);
      }

      cb(null, true);
    }
  });
};

// Save images to disk
const saveImages = async (req, res, next) => {
  const files = req.files || (req.file ? [req.file] : []);
  const savedPaths = [];

  try {
    if (files.length === 0) {
      return next();
    }

    // Validate all files before saving any
    for (const file of files) {
      const extension = imageExtension(file.buffer);

      if (!extension) {
        const error = new Error("Invalid image file");
        error.statusCode = 400;
        throw error;
      }

      file.extension = extension;
    }

    await fs.mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      file.filename =
        `${req.user.userId}-${crypto.randomUUID()}${file.extension}`;

      const filePath = path.join(uploadDir, file.filename);

      await fs.writeFile(filePath, file.buffer, { flag: "wx" });

      savedPaths.push(filePath);

      delete file.buffer;
      delete file.extension;
    }

    next();

  } catch (error) {
    // Delete files saved before an upload error
    await Promise.allSettled(
      savedPaths.map((filePath) => fs.unlink(filePath))
    );

    next(error);
  }
};

module.exports = {
  imageExtension,

  array: (field, count) => [
    createUpload(count).array(field, count),
    saveImages
  ],

  single: (field) => [
    createUpload(1).single(field),
    saveImages
  ]
};