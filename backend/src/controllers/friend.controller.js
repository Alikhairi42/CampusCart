const AppError = require("../utils/AppError");
const friendService = require("../services/friend.service");
const { json, success } = require("zod");
const { ne } = require("zod/v4/locales");

//===============this is ali's part===========================================

const sendRequest = async(req, res, next)=>{
    try{
        const newship = await friendService.sendFriendRequest(req.user.userId, req.body.userId)
        console.log(newship)
        res.status(200).json({
            success: true,
            data: newship,
        });

    }catch(error){
        console.error("sendRequest :", error);
        next(error);    
    }
}

/// khasni nrj3 liha
const accept_Or_decline = async(req, res , next)=>{
   try {
        const result = await friendService.handleFriendRequest(
            req.params.id,
            req.body.action,
            req.user.userId
        );

     res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

const allrequest = async(req , res, next) =>{
    try{
        const all = friendService.allrequestserver(req.user.userId);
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
        const allfriend = friendService.get_all_frinds(req.user.userId);
        res.status(200),json({
            success: true,
            data: allfriend
        })

    }catch(error){
        console.error("getFriend" ,error);
        next(error);
    }
}


module.exports = {sendRequest ,accept_Or_decline , allrequest, getFriend}