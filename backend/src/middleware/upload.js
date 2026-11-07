const multer = require("multer");
const path = require("path");
const fs = require("fs/promises");
const crypto = require("crypto");

const uploadDir = path.join(__dirname, "../../uploads");
const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
const parser = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 0 },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(Object.assign(new Error("Only JPEG, PNG and WebP images are allowed"), { statusCode: 400 }));
    }
    cb(null, true);
  },
});

// Check the file signature rather than trusting the supplied MIME type or name.
function imageExtension(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return ".png";
  if (buffer.length >= 3 && buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) return ".jpg";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return ".webp";
  return null;
}

module.exports = {
  imageExtension,
  single: (field) => [
    parser.single(field),
    async (req, res, next) => {
      if (!req.file) return next();
      try {
        const extension = imageExtension(req.file.buffer);
        if (!extension) throw Object.assign(new Error("Invalid image file"), { statusCode: 400 });
        await fs.mkdir(uploadDir, { recursive: true });
        req.file.filename = `${req.user.userId}-${crypto.randomUUID()}${extension}`;
        await fs.writeFile(path.join(uploadDir, req.file.filename), req.file.buffer, { flag: "wx" });
        delete req.file.buffer;
        next();
      } catch (error) {
        next(error);
      }
    },
  ],
};
