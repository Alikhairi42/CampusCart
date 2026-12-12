const AppError = require("../utils/AppError");
const userModel = require("../../prisma/models/user.model");
//===============this is ali's part and salah's part===========================================
const PRESENCE_TIMEOUT_MS = 64_000;
const setUserPresence = async (userId, isOnline) => {
  let lastSeenAt;
  if (isOnline) {
    lastSeenAt = new Date();
  } else {
    lastSeenAt = null;
  }

  try {
    return await userModel.updateUser(userId, {
      lastSeenAt,
    });
  } catch (error) {
    if (error.code === "P2025")
      throw new AppError("User not found", 404, "USER_NOT_FOUND");

    throw error;
  }
};

const isUserOnline = (lastSeenAt) => {
  if (!lastSeenAt) {
    return false;
  }

  return lastSeenAt.getTime() > Date.now() - PRESENCE_TIMEOUT_MS;
};
module.exports = { setUserPresence, isUserOnline };