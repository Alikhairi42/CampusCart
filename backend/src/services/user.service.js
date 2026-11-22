const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")

//===============this is ali's part===========================================

const getPublicProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return user;
};

const updateMyProfile = async (userId, updateData) => {
  try {
    return await userModel.updateUser(userId, updateData);
  } catch (error) {
    console.error("updateMyProfile", error);  
    if (error.code === "P2025") {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    throw error;
  }
};

module.exports = {
  getPublicProfile,
  updateMyProfile
};