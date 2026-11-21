const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");
const friendModul = require("../../prisma/models/friends.model");
const { id } = require("zod/v4/locales");

const sendFriendRequest = async(requesterId, addresseeId) =>{

    if(requesterId == addresseeId){
        throw new AppError("You cannot send a friend request to yourself", 400, "CANNOT_FRIEND_SELF");
    }

    const targetUser = await userModel.findUserById(addresseeId)
    if (!targetUser || targetUser.isDeleted) {
        throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const check = await friendModul.checkship(requesterId,addresseeId);
    if(check){
        if(check.status === "ACCEPTED"){
             throw new AppError("You are already friends", 409, "ALREADY_FRIENDS");
        }
    throw new AppError("A friend request is already pending", 409, "REQUEST_ALREADY_PENDING");
    }

    const newUserF = friendModul.createFriendship(requesterId, addresseeId, "PENDING")
    return(newUserF)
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
        throw new AppError("This request is already accepted", 400, "ALREADY_ACCEPTED");
    }

    if(action === "accept"){
       const update = friendModul.updateFriend(Id_fr, {status : "ACCEPTED"})
       return update;
    }

    else if(action  === "decline"){
        const delete_ = friendModul.deleteFriend(Id_fr);
        return { message: "Friend request declined"};
    }
    else {
        throw new AppError("Action must be either 'accept' or 'decline'", 400, "INVALID_ACTION");
    }
};

const allrequestserver = async(id) =>{
    return await friendModul.getpendigrequest(id);
}

const get_all_frinds = async(id)=>{
    return await friendModul.get_my_frinds(id);
}

module.exports = { sendFriendRequest, handleFriendRequest, allrequestserver,get_all_frinds}