const userService = require("../services/user.service");

//===============this is ali's part===========================================
const getPublicProfile = async (req, res, next) => {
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
    console.error("getPublicProfile :",error);
    next(error);
  }
};

const updateMyProfile = async (req, res, next) => {
  try {
    const { firstName, lastName, bio, phone, campus, avatarUrl, preferredLanguage } = req.body;
    
    const updatedUser = await userService.updateMyProfile(req.user.userId, {
      firstName, lastName, bio, phone, campus, preferredLanguage, avatarUrl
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
        preferredLanguage: updatedUser.preferredLanguage,
        avatarUrl: updatedUser.avatarUrl
      } 
    });
  } catch (error) {
    console.error("updateMyProfile",error)
    next(error);
  }
};

//======================================this is salah's part==================
const getFriends = async (req, res, next)=>
{
    try 
    {
      const id =  req.params.id || req.user.userId;      
      const friends = await userService.getFriends(id);
        return (res.status(200).json({
            success: true, data : friends
        }))
    }
    catch(error)
    {
        next(error);
    }
}


module.exports = { getPublicProfile, updateMyProfile , getFriends};