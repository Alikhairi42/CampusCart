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
    const all_compus = [
    "RABAT",
    "KHOURIBGA",
    "BENGUERIR",
    "TETOUAN"
    ];
    if(typeof updateData.campus != "string"){
      throw new AppError("invalid campus", 400, "VALIDATION_ERROR");
    }
    campus_upper = updateData.campus.trim().toUpperCase();
    if(!all_compus.includes(campus_upper)){
        throw new AppError("invalid campus", 400, "VALIDATION_ERROR");
    }
    updateData.campus = campus_upper;
    return await userModel.updateUser(userId, updateData);
  } catch (error) {
    console.error("updateMyprodu", error)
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
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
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