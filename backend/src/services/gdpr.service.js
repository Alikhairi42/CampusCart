const userModel = require("../../prisma/models/user.model");
const gdprModel = require("../../prisma/models/gdpr.model");
const emailService = require("./email.service");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const path = require("path");
const deleteUploadedFiles = require("../utils/deleteUploadedFiles");


const createHash = (token)=>
  crypto.createHash("sha256").update(token).digest("hex");


const Exportdata = async (id) => {
  const user = await gdprModel.findFullUserData(id);
  if (!user) 
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  await gdprModel.creategdprrequest(id, "EXPORT", "COMPLETED");
  const emailSent = await emailService.sendDataExportEmail(
    user.email,
    user.username,
  );
  if (!emailSent) {
    console.error("Data export completed, but its notification email was not sent");
  }
  for (const product of user.products) {
    product.price = Number(product.price);
  }
  return user;
};

const RequestDeleteAccount = async (id, password, baseUrl) => {
  const user = await userModel.findUserById(id);
  if (!user) 
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  if ( typeof password !== "string" ||
        password.length === 0 ||
  !(await bcrypt.compare(password, user.passwordHash))
) {
  throw new AppError("Invalid password", 401, "INVALID_CREDENTIALS");
}
  const token = crypto.randomBytes(32).toString("hex");

  const hashedTken = createHash(token);
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15);
  const deletionRequest = await gdprModel.createDeleteRequest(id, hashedTken, expiresAt);
  const link = `${baseUrl}/api/gdpr/confirm-delete?token=${token}`;
  const emailSent = await emailService.sendDeletionLinkEmail(
    user.email,
    user.username,
    link,
  );
  if (!emailSent) {
    await gdprModel.failDeleteRequest(id, deletionRequest.id, hashedTken);
    throw new AppError(
      "Could not send the deletion confirmation email. Please try again.",
      503,
      "EMAIL_DELIVERY_FAILED",
    );
  }

  return { message: "Confirmation email sent" };
};

const confirmDelete = async (token) => {
  if (!token) 
    throw new AppError("Token required", 400, "NO_TOKEN");
  if (typeof token !== "string" || token.length !== 64) 
    throw new AppError("Invalid token", 400, "INVALID_TOKEN");
  const hashedTken= createHash(token);
  const saved_token = await gdprModel.gettoken(hashedTken);
  if (!saved_token || saved_token.expiresAt < new Date())
    throw new AppError("invalid or expired token", 400, "INVALID_TOKEN");
  const user = await userModel.findUserById(saved_token.userId);
  if (!user) 
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  const user_info = {
    email: user.email,
    username: user.username,
    id: user.id,
  };
  const images = [];
  for (const product of user.products) {
    for (const image of product.images) {
      images.push(image.url);
    }
  }
  await gdprModel.completeDelete(saved_token.userId, hashedTken);
  const emailSent = await emailService.sendDeletionEmail(
    user_info.email,
    user_info.username,
  );
  const imagePaths = images.map((image) =>
    path.join(__dirname, "../../", image),
  );
  if (user.avatarUrl) {
    imagePaths.push(path.join(__dirname, "../../", user.avatarUrl));
  }
  const cleanupErrors = await deleteUploadedFiles(imagePaths);
  if (!emailSent) {
    console.error("Account was deleted, but its the email was not sent");
  }
  if (cleanupErrors.length > 0) {
    console.error("Some cleanup operations failed during account deletion:", cleanupErrors);
  }
  return { success: true };
};

module.exports = {
  Exportdata,
  RequestDeleteAccount,
  confirmDelete,
};
