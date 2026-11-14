const userModel = require("../../prisma/models/user.model");
const AppError = require("../utils/AppError")
const prisma = require("../config/prisma");
const getfriends = require("../controllers/user.controller");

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
 
  const user = await prisma.user.findUnique({
    where :{
      id : userId
    }
  });
  if (!user)
  {
    throw new AppError("no user with this id",400, "VALIDATION_ERROR");
  }
    const friendships = await prisma.friendship.findMany({
    where: {
      status: "ACCEPTED",
      OR: [
        { requesterId: userId },
        { addresseeId: userId }
      ]
    },
    include: {
      requester: {
        select :
        {

          id: true,
          firstName : true,
          lastName: true,
          avatarUrl: true,
          isOnline: true
        }
      },
      addressee:
      {
        select :
        {
          id: true,
          firstName : true,
          lastName: true,
          avatarUrl: true,
          isOnline: true
        }
      }
    }
  });

  return friendships.map(friendship => {
    if (friendship.requesterId === userId) {
      return friendship.addressee;
    }

    return friendship.requester;
  });
};


module.exports = {
  getPublicProfile,
  updateMyProfile,
  getfriends
};