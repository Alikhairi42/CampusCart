const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")
const { isUserOnline } = require("./presence.service");
const path = require("path");
const fs = require("fs/promises");

//===============this is ali's part===========================================

const getPublicProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return { ...user, isOnline: isUserOnline(user.lastSeenAt) };
};
//====================this part edite by salah===================================
const delete_avatar = async (url) =>{
  if (!url)
    return ;
  const image_path = path.join(__dirname, "../../", url);
  try{
    await fs.unlink(image_path);
  }
  catch(error)
  {
    console.error("error is " + error);
    if (error.code !== "ENOENT")
      throw error;
  }
}

const updateMyProfile = async (userId, updateData) => {
  const new_avatar = updateData.avatarUrl;
  try {
    const user = await userModel.findUserById(userId);
    if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  const deleteavatar = updateData.removeAvatar === "true";
  delete updateData.removeAvatar;
  const oldavatarUrl = user.avatarUrl;
  if (deleteavatar)
    updateData.avatarUrl = null;
  else if (!updateData.avatarUrl) 
    delete updateData.avatarUrl;
  const updated_user = await userModel.updateUser(userId, updateData);
  if (oldavatarUrl && (deleteavatar || updateData.avatarUrl))
    await delete_avatar(oldavatarUrl);
  return {
    ...updated_user,
    isOnline: isUserOnline(updated_user.lastSeenAt),
  };
  } catch (error) {
    console.error("updateMyProfile", error);  
    if (error.code === "P2025") {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    await delete_avatar(new_avatar);
    throw error;
  }
};



module.exports = {
  getPublicProfile,
  updateMyProfile
};