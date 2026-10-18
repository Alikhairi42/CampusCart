const userModel = require("../../prisma/models/user.model");

const getPublicProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw { statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" };
  }
  return user;
};

const updateMyProfile = async (userId, updateData) => {
  const updatedUser = await userModel.updateUser(userId, updateData);
  return updatedUser;
};

module.exports = {
  getPublicProfile,
  updateMyProfile,
};