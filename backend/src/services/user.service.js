const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")
const path = require("path");
const fs = require("fs/promises");

//===============this is ali's part===========================================

const getPublicProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  return user;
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
    if (error.code !== "ENOENT")
      throw error;
  }
}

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
    //this is an error since the user cannot upload a new avatar and  requesting to delete the old one at the same time
  }
};

const cleanupAvatar = async (url, errorMessage) => {
  try {
    await delete_avatar(url);
  } catch (error) {
    console.error(errorMessage, error);
  }
};

const updateMyProfile = async (userId, updateData) => {
  const new_avatar = updateData.avatarUrl;
  try {
    const user = await userModel.findUserById(userId);
    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const removeAvatar = isAvatarRemovalRequested(updateData.removeAvatar);
    delete updateData.removeAvatar;
    const oldavatarUrl = user.avatarUrl;
    validateAvatarUpdate(removeAvatar, new_avatar);

    if (removeAvatar) {
      updateData.avatarUrl = null;
    } else if (!updateData.avatarUrl) {
      delete updateData.avatarUrl;
    }

    const updated_user = await userModel.updateUser(userId, updateData);
    if (oldavatarUrl && (removeAvatar || updateData.avatarUrl)) {
      // The update is committed; cleanup failure must not invalidate it.
      await cleanupAvatar(oldavatarUrl, "Failed to delete old avatar");
    }
    return updated_user;
  } catch (error) {
    console.error("updateMyProfile", error);
    // The failed update never references the new upload; preserve the original error.
    await cleanupAvatar(new_avatar, "Failed to clean up new avatar");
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