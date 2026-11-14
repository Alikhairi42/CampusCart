const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")
// const prisma = require("../config/prisma");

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
    if (error.code === "P2025") {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    throw error;
  }
};
//===================this is salah's part=======================

const getFriends = async (userId) => {

  const user = await userModel.checkUserIfExists(userId);
  if (!user)
  {
    throw new AppError("no user with this id",400, "VALIDATION_ERROR");
  }
  const friends = await userModel.friends(userId);
  return friends.map(friend => {
    if (friend.requesterId === userId) {
      return friend.addressee;
    }
    return friend.requester;
  });
};


module.exports = {
  getPublicProfile,
  updateMyProfile,
  getFriends
};