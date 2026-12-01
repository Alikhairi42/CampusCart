
// const AppError = require("../utils/AppError");
// const userModel = require("../../prisma/models/user.model");

// const PRESENCE_TIMEOUT_MS = 60_000;

// const setUserOnline = async (userId, isOnline) =>{
//     try {
//         return await userModel.updateUser(userId, {isOnline : isOnline, lastSeenAt: isOnline ? new Date() : null});
//     }
//     catch(error)
//     {
//         if (error.code === "P2025")
//             throw new AppError ("User not found", 404, "USE_NOT_FOUND");
//         throw error;
//     }
// }

// const isUserOnline = (lastSeenAt) => {
//     return lastSeenAt && lastSeenAt.getTime() > Date.now() - PRESENCE_TIMEOUT_MS;
// };

// module.exports = {setUserOnline, isUserOnline};


const AppError = require("../utils/AppError");
const userModel = require("../../prisma/models/user.model");

const PRESENCE_TIMEOUT_MS = 44_000;

const setUserPresence = async (userId, isOnline) => {
  try {
    return await userModel.updateUser(userId, {
      lastSeenAt: isOnline ? new Date() : null,
    });
  } catch (error) {
    if (error.code === "P2025")
      throw new AppError("User not found", 404, "USER_NOT_FOUND");

    throw error;
  }
};

const isUserOnline = ( lastSeenAt ) =>
  Boolean(lastSeenAt && lastSeenAt.getTime() > Date.now() - PRESENCE_TIMEOUT_MS);

// const withOnlineStatus = (user) => {
//   const { lastSeenAt, ...profile } = user;
//   return { ...profile, isOnline: isUserOnline({ lastSeenAt }) };
// };

module.exports = { setUserPresence, isUserOnline };