const userService = require("../services/user.service");

const getPublicProfile = async (req, res) => {
  try {
    const user = await userService.getPublicProfile(req.params.id);

    res.status(200).json({ 
      success: true, 
      data: {
        id: user.id, 
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl, 
        bio: user.bio,
        campus: user.campus,
        isOnline: user.isOnline, 
        createdAt: user.createdAt
      } 
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: { message: error.message } });
    }
    console.log(error);
    res.status(500).json({ success: false, error: { message: "Server error" } });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio, phone, campus, preferredLanguage } = req.body;
    
    const updatedUser = await userService.updateMyProfile(req.user.userId, {
      firstName, lastName, bio, phone, campus, preferredLanguage
    });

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
        preferredLanguage: updatedUser.preferredLanguage
      } 
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: { message: error.message } });
    }
    console.log(error);
    res.status(500).json({ success: false, error: { message: "Server error" } });
  }
};

module.exports = { getPublicProfile, updateMyProfile };