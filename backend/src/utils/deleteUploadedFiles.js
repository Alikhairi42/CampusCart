const fs = require("node:fs/promises");

const deleteUploadedFiles = async (files) => {
  if (!files) return;

  const fileList = Array.isArray(files) ? files : [files];

  await Promise.all(
    fileList.map(async (file) => {
      if (!file.path) return;

      try {
        await fs.unlink(file.path);
      } catch (err) {
        if (err.code !== "ENOENT") {
          console.error("Failed to delete uploaded file:", err);
        }
      }
    })
  );
};

module.exports = deleteUploadedFiles;