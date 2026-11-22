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
  if (!user) throw new AppError("User not found", 404);

  if (!password || !await bcrypt.compare(password, user.passwordHash))
    throw new AppError("Invalid password", 401);

  const token = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  await gdprModel.saveDeleteToken(
    id, hashedToken, new Date(Date.now() + 15 * 60 * 1000)
  );

  const link = `${baseUrl || process.env.FRONTEND_URL}:8443/api/gdpr/confirm-delete?token=${token}`;

  await gdprModel.creategdprrequest(id, "DELETE", "PENDING");
  await emailService.sendDeletionLinkEmail(user.email, user.username, link);

  return { message: "Confirmation email sent" };
};

const ConfirmDeleteAccount = async (token) => {
  if (!token) throw new AppError("Token required", 400);

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const request = await gdprModel.findDeleteToken(hashedToken);

  if (!request || request.expiresAt < new Date())
    throw new AppError("Invalid or expired token", 400);

  const user = await userModel.findUserById(request.userId);
  if (!user) throw new AppError("User not found", 404);

  await gdprModel.deleteuser(request.userId);
  await gdprModel.deleteDeleteToken(hashedToken);
  await gdprModel.creategdprrequest(request.userId, "DELETE", "COMPLETED");
  await emailService.sendAccountDeletionEmail(user.email, user.username);

  return { success: true };
};


module.exports = {
  Exportdata,
  RequestDeleteAccount,
  ConfirmDeleteAccount,
  DeleteAccount: RequestDeleteAccount,
};
