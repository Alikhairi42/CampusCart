const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")
const path = require("path");
const fs = require("fs");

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
    const user = await userModel.findUserById(userId);
    let deleteavatar = updateData.removeAvatar;
    let oldavatarUrl = "";
    if (user.avatarUrl || updateData.avatarUrl !== "")
        oldavatarUrl = user.avatarUrl;
    delete updateData.removeAvatar;
    console.log("avatar url is " + updateData.avatarUrl);
    await userModel.updateUser(userId, updateData);
    if (deleteavatar)
    {
 try {
          const oldavatar = path.join(__dirname, "../../", oldavatarUrl);
          await fs.unlink(oldavatar);
        }
        catch(error)
        {
          if (error.code != "ENOENT")
            throw error;
        }
    }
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