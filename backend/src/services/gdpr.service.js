const userModel = require("../../prisma/models/user.model");
const gdprModel = require("../../prisma/models/gdpr.model");
const emailService = require("./email.service");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const Exportdata = async (id) => {
  const user = await gdprModel.findFullUserData(id);
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");
  await gdprModel.creategdprrequest(id, "EXPORT", "COMPLETED");
  await emailService.sendDataExportEmail(user.email, user.username || user.firstName);
  delete user.passwordHash;
  delete user.twoFactorSecret;
  return user;
};

const RequestDeleteAccount = async (id, password, baseUrl) => {
  const user = await userModel.findUserById(id);
  if (!user) throw new AppError("User not found", 404, "USER_NOT_FOUND");

  if (!password || !await bcrypt.compare(password, user.passwordHash))
    throw new AppError("Incorrect password", 401, "INVALID_CREDENTIALS");

  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + 15);
  await gdprModel.saveDeleteToken(
    id, token, expiresAt
  );

  const link = `${baseUrl}/api/gdpr/confirm-delete?token=${token}`;

  await gdprModel.creategdprrequest(id, "DELETE", "PENDING");
  await emailService.sendDeletionLinkEmail(user.email, user.username, link);

  return { message: "Confirmation email sent" };
};




const confirmDelete = async(token)=>{
  if (!token)
    throw new AppError("Token required", 400, "NO_TOKEN");
  const saved_token = await gdprModel.gettoken(token);
  if (!saved_token || saved_token.expiresAt < new Date())
    throw new AppError("invalid or expired token", 400, "INVALID_TOKEN");
  const user = await userModel.findUserById(saved_token.userId);
  if (!user)
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  await gdprModel.creategdprrequest(user.id, "DELETE", "COMPLETED");
  await emailService.sendDeletionEmail(user.email, user.username);
  await gdprModel.deleteToken(token);
  await gdprModel.deleteuser(saved_token.userId);
  return {success : true};
}

module.exports = {
  Exportdata,
  RequestDeleteAccount,
  confirmDelete
}