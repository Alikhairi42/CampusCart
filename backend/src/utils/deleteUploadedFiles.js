const fs = require("node:fs/promises");

const deleteUploadedFiles = async (files) => {
  if (!files) return [];

  const fileList = Array.isArray(files) ? files : [files];
  const errors = [];

  await Promise.all(
    fileList.map(async (file) => {
      const filePath = typeof file === "string" ? file : file?.path;
      if (!filePath) return;

      try {
        await fs.unlink(filePath);
      } catch (err) {
        if (err.code !== "ENOENT") {
          errors.push({ path: filePath, error: err });
        }
      }
    })
  );

  return errors;
};

module.exports = deleteUploadedFiles;