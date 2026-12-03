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
//====================this part edite by salah in avatar lines===================================
const delete_avatar = async (url) =>{
  if (!url)
    return ;
  const image_path = path.join(__dirname, "../../", url);
  try{
    await fs.unlink(image_path);
  }
  catch(error)
  {
    if (error.code !== "ENOENT")
      throw error;
  }
}

const UPLOADS_DIR = path.resolve(__dirname, "../../uploads");

const cleanupUploadedFile = async (filePath) => {
  if (!filePath) return;
   const resolvedPath = path.resolve(filePath);
    if (path.dirname(resolvedPath) !== UPLOADS_DIR) {
    throw new Error("Refusing to delete a file outside the uploads directory");
  }
  try {
    await fs.unlink(resolvedPath);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

const isAvatarRemovalRequested = (value) =>(
  value === true || value === "true"
);

const validateAvatarUpdate = (removeAvatar, newAvatar) => {
  if (removeAvatar && newAvatar) {
    throw new AppError(
      "Cannot upload a new avatar and delete the old one at the same time",
      400,
      "INVALID_AVATAR_UPDATE",
    );
    //this is an error since the user 0cannot upload a new avatar and  requesting to delete the old one at the same time
  }
};

const cleanupAvatar = async (url, errorMessage) => {
  try {
    await delete_avatar(url);
  } catch (error) {
    console.error(errorMessage, error);
  }
};

const updateMyProfile = async (userId, updateData, uploadedAvatarPath) => {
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
    // The failed update never references the new upload; preserve the original error.
    if (uploadedAvatarPath) 
    await cleanupUploadedFile(uploadedAvatarPath);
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