const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");
const { user } = require("../config/prisma");

const sendFriendRequest = async(requesterId, addresseeId) =>{

    if(requesterId == addresseeId){
        throw new AppError("You cannot send a friend request to yourself", 400, "CANNOT_FRIEND_SELF");
    }

    const targetUser = await userModel.findUserById(addresseeId)
    if (!targetUser || targetUser.isDeleted) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const check = await userModel.checkship(requesterId,addresseeId);
    if(check){
        if(check.status === "ACCEPTED"){
             throw new AppError("You are already friends", 409, "ALREADY_FRIENDS");
        }
    throw new AppError("A friend request is already pending", 409, "REQUEST_ALREADY_PENDING");
    }

    const newUserF = userModel.createFriendship(requesterId, addresseeId, "PENDING")
    return(newUserF)
}

module.exports = { sendFriendRequest}