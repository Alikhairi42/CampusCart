const userModel = require("../../prisma/models/user.model");
const gdprModel = require("../../prisma/models/gdpr.model");
const emailService = require("./email.service");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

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
  if (!user) throw new AppError("User not found or deleted", 404, "NOT_FOUND");
  if (!password) {
    await gdprModel.creategdprrequest(id, "DELETE", "FAILED");
    throw new AppError("Enter a password", 400, "NO_PASSWORD");
  }
  if (!await bcrypt.compare(password, user.passwordHash)) {
    await gdprModel.creategdprrequest(id, "DELETE", "FAILED");
    throw new AppError("Invalid password", 401, "NO_MATCH");
  }

  const token = jwt.sign({ userId: id, action: "CONFIRM_DELETE" }, process.env.JWT_SECRET, { expiresIn: "15m" });
  const host = baseUrl || process.env.FRONTEND_URL || "https://localhost:8443";
  const link = `${host}/api/gdpr/confirm-delete?token=${encodeURIComponent(token)}`;

  await gdprModel.creategdprrequest(id, "DELETE", "PENDING");
  await emailService.sendDeletionLinkEmail(user.email, user.username || user.firstName, link);

  return { message: "Confirmation email sent" };
};

const ConfirmDeleteAccount = async (token) => {
  if (!token) throw new AppError("Confirmation token is required", 400, "MISSING_TOKEN");
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Confirmation link has expired or is invalid", 400, "INVALID_TOKEN");
  }
  if (decoded.action !== "CONFIRM_DELETE" || !decoded.userId) {
    throw new AppError("Invalid confirmation token", 400, "INVALID_TOKEN");
  }

  const user = await userModel.findUserById(decoded.userId);
  if (!user) throw new AppError("User not found or already deleted", 404, "NOT_FOUND");

  await gdprModel.creategdprrequest(decoded.userId, "DELETE", "COMPLETED");
  await emailService.sendAccountDeletionEmail(user.email, user.username || user.firstName);
  await gdprModel.deleteuser(decoded.userId);
  return { success: true };
};

module.exports = {
  Exportdata,
  RequestDeleteAccount,
  ConfirmDeleteAccount,
  DeleteAccount: RequestDeleteAccount,
};
