const authService = require("../services/auth.service");

const getPublicProfile = async (req, res) => {
  try {
    const user = await authService.findUserById(req.params.id);
    if (!user) 
        return res.status(404).json({ success: false, error: { message: "User not found" } });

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
    res.status(500).json({ success: false, error: { message: "Server error" } });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { firstName, lastName, bio, phone, campus, preferredLanguage } = req.body;
    const updatedUser = await authService.updateUser(req.user.userId, {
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
<<<<<<< Updated upstream
    res.status(500).json({ success: false, error: { message: "Server error" } });
=======
    console.log(error);
    res.status(500).json({ success: false, error: { message: "Server error" } });// hta nqad error code
>>>>>>> Stashed changes
  }
};

module.exports = { getPublicProfile, updateMyProfile };