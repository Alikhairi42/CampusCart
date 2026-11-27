const { success } = require("zod");
const friendService = require("../services/friend.service");

//===============this is ali's part===========================================

const sendRequest = async(req, res, next)=>{
    try{
        const newship = await friendService.sendFriendRequest(req.user.userId, req.body.userId)
        res.status(201).json({
            success: true,
            data: newship,
        });

    }catch(error){
        console.error("sendRequest :", error);
        next(error);    
    }
}

const accept_Or_decline = async(req, res , next)=>{
   try {
        const result = await friendService.handleFriendRequest(
            req.params.id,
            req.body.action,
            req.user.userId
        );

     res.status(200).json({
        success: true,
        data: result,
     });
    } catch (error) {
        next(error);
    }
}

const allrequest = async(req , res, next) =>{
    try{
        const all = await friendService.allrequestserver(req.user.userId);
        res.status(200).json({
            success: true,
            data: all
        });
    }catch(error){
        console.error("allrequests" ,error);
        next(error);
    }
}

const getFriend = async(req, res, next)=>{
    try{
        const allfriend = await friendService.get_all_frinds(req.user.userId);
        res.status(200).json({
            success: true,
            data: allfriend
        })

    }catch(error){
        console.error("getFriend" ,error);
        next(error);
    }
}

const removeFriend = async (req, res, next) => {
    try {
        await friendService.removeFriend(req.params.id, req.user.userId);
        res.status(200).json({
            success: true,
            message: "Friend removed successfully",
        });
    } catch (error) {
        next(error);
    }
};

const checkisfrinds = async(req, res, next)=>{
    try{
        const check = await friendService.checkfriends(req.user.userId, req.body.userId);
        res.status(200).json({
            success: true,
            data: check
        })
    }catch(error){
        console.error("checkisfrinds", error);
        next(error);
    }
}


module.exports = {sendRequest, accept_Or_decline, allrequest, getFriend, removeFriend, checkisfrinds};