const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");
const friendModul = require("../../prisma/models/friends.model");

//===============this is ali's part===========================================
const sendFriendRequest = async(requesterId, addresseeId) =>{

    if(requesterId === addresseeId){
        throw new AppError("You cannot send a friend request to yourself", 422, "CANNOT_FRIEND_SELF");
    }

    const targetUser = await userModel.findUserById(addresseeId)
    if (!targetUser) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const check = await friendModul.checkship(requesterId,addresseeId);
    if(check){
        if(check.status === "ACCEPTED"){
             throw new AppError("You are already friends", 409, "ALREADY_FRIENDS");
        }
        if (check.status === "PENDING") {
          throw new AppError("A friend request is already pending", 409, "REQUEST_ALREADY_PENDING");
        }
    }

    try {
        return await friendModul.createFriendship(requesterId, addresseeId, "PENDING");
    } catch (error) {
        if (error && error.code === "P2002") {
            throw new AppError("A friend request is already pending", 409, "REQUEST_ALREADY_PENDING");
        }
        throw error;
    }
}

const handleFriendRequest = async(Id_fr, action, revc)=>{
    const friendship = await friendModul.findFriendById(Id_fr);
    if(!friendship){
        throw new AppError("Friend request not found", 404, "REQUEST_NOT_FOUND");
    }

    if(friendship.addresseeId !== revc){
        throw new AppError("You are not authorized to respond to this request", 403, "FORBIDDEN");
    }

    if(friendship.status === "ACCEPTED"){
        throw new AppError("This request has already been accepted", 400, "ALREADY_ACCEPTED");
    }

    if(action === "accept"){
       const update = await friendModul.updateFriend(Id_fr, {status : "ACCEPTED"})
       return update;
    }

    else if(action  === "decline"){
        await friendModul.deleteFriend(Id_fr);
        return { message: "Friend request declined"};
    }
    else {
        throw new AppError("Action must be either accept or decline", 400, "INVALID_ACTION");
    }
};

const allrequestserver = async(id) =>{
    return await friendModul.getpendigrequest(id);
}

const get_all_frinds = async(id)=>{
    return await friendModul.get_my_frinds(id);
}

const removeFriend = async (friendshipOrUserId, userId) => {
    const friendship = await friendModul.findFriendshipForRemoval(friendshipOrUserId, userId);
    if (!friendship) {
        throw new AppError("Friendship not found", 404, "FRIENDSHIP_NOT_FOUND");
    }

    if (friendship.requesterId !== userId && friendship.addresseeId !== userId) {
        throw new AppError("You are not authorized to remove this friendship", 403, "FORBIDDEN");
    }

    await friendModul.deleteFriend(friendship.id);
};

const checkfriends = async(userId, id)=>{
    if(userId === id){
         throw new AppError("You cannot send a friend request to yourself", 400, "CANNOT_FRIEND_SELF");
    }
    const targetUser = await userModel.findUserById(id)
    if (!targetUser) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    const check = await friendModul.checkship(userId,id);
    if(!check){
        return {friendshipId: null };
    }
    else{
        return check
    }
}
module.exports = {
    sendFriendRequest,
    handleFriendRequest,
    allrequestserver,
    get_all_frinds,
    removeFriend,
    checkfriends,
};