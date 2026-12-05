const userService = require("../services/user.service");
const {isUserOnline} =  require("../services/presence.service");
const AppError = require("../utils/AppError");

//===============this is ali's part===========================================

const getPublicProfile = async (req, res, next) => {
  try {
    const user = await userService.getPublicProfile(req.params.id);

    res.status(200).json({ 
      success: true, 
      data: {
        id: user.id, 
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl, 
        bio: user.bio,
        campus: user.campus,
        isOnline: isUserOnline(user.lastSeenAt),
        createdAt: user.createdAt,
        products: user.products
      } 
    });
  } catch (error) {
      console.error("getPublicProfile:", error);
    next(error);
  }
};
//================================ali part edited by salah===========================================
const updateMyProfile = async (req, res, next) => {
  try {
    if (req.body.campus === "") {
        delete req.body.campus;
    }
    if (req.file)
      req.body.avatarUrl = `/uploads/${req.file.filename}`;
    const updatedUser = await userService.updateMyProfile(req.user.userId, req.body, req.file?.path);
    res.status(200).json({ 
      success: true, 
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        username: updatedUser.username,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        bio: updatedUser.bio,
        phone: updatedUser.phone, 
        campus: updatedUser.campus,
        avatarUrl: updatedUser.avatarUrl,
        isOnline: isUserOnline(updatedUser.lastSeenAt),
      } 
    });
  } catch (error) {
    console.error("updateMyProfile",error)
    next(error);
  }
};


module.exports = { getPublicProfile, updateMyProfile};
