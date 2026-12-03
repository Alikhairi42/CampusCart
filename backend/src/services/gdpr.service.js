const userModel = require("../../prisma/models/user.model");
const gdprModel = require("../../prisma/models/gdpr.model");
const emailService = require("./email.service");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const path = require("path");
const fs = require("fs/promises");

const delete_avatar = async (avatarUrl) => {
  if (!avatarUrl) 
    return;
  const avatarPath = path.join(__dirname, "../../", avatarUrl);
  try {
    await fs.unlink(avatarPath);
  }catch (error) {
    if (error.code !== "ENOENT") {
      throw new AppError("Failed to delete avatar", 500, "AVATAR_DELETE_FAILED");
    }
  }
};

const delete_images = async (images) => {
  const errors = [];
  for (const image of images) {
    try {
      const imagePath = path.join(__dirname, "../../", image);
      await fs.unlink(imagePath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        errors.push(error);
      }
    }
  }
  return errors;
};

const Exportdata = async (id) => {
  const user = await gdprModel.findFullUserData(id);
  if (!user) 
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  await gdprModel.creategdprrequest(id, "EXPORT", "COMPLETED");
  const emailSent = await emailService.sendDataExportEmail(
    user.email,
    user.username || user.firstName,
  );
  if (!emailSent) {
    console.error("Data export completed, but its notification email was not sent");
  }
  delete user.passwordHash;
  delete user.twoFactorSecret;
  for (const product of user.products) {
    product.price = Number(product.price);
  }
  return user;
};

const RequestDeleteAccount = async (id, password, baseUrl) => {
  const user = await userModel.findUserById(id);
  if (!user) 
    throw new AppError("User not found", 404, "USER_NOT_FOUND");

  if (!password || !(await bcrypt.compare(password, user.passwordHash)))
    throw new AppError("Incorrect password", 401, "INVALID_CREDENTIALS");

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15);
  const deletionRequest = await gdprModel.createDeleteRequest(id, token, expiresAt);
  const link = `${baseUrl}/api/gdpr/confirm-delete?token=${token}`;
  const emailSent = await emailService.sendDeletionLinkEmail(
    user.email,
    user.username,
    link,
  );
  if (!emailSent) {
    await gdprModel.failDeleteRequest(id, deletionRequest.id, token);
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
  const saved_token = await gdprModel.gettoken(token);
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
  const images = await gdprModel.getUserImages(user.id);
  await gdprModel.completeDelete(saved_token.userId, token);
  const emailSent = await emailService.sendDeletionEmail(
    user_info.email,
    user_info.username,
  );
  const cleanupErrors = [];
  try {
    await delete_avatar(user.avatarUrl);
  } catch (error) {
    cleanupErrors.push(error);
  }
  cleanupErrors.push(...await delete_images(images));
  if (!emailSent) {
    console.error("Account was deleted, but its the email was not sent");
  }
  if (cleanupErrors.length > 0) {
    console.error("Some cleanup operations failed during account deletion:", cleanupErrors);
    throw new AppError("Failed to delete some images", 500, "IMAGE_DELETE_FAILED");
  }
  return { success: true };
};

module.exports = {
  Exportdata,
  RequestDeleteAccount,
  confirmDelete,
};
