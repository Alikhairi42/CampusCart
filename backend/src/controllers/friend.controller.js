const AppError = require("../utils/AppError");
const authService = require("../services/friend.service");
const { json } = require("zod");
const { ne } = require("zod/v4/locales");

const sendRequest = async(req, res, next)=>{
    try{
        const newship = await authService.sendFriendRequest(req.user.userId, req.body.userId)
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

const accept_Or_decline = async(req, res , next)=>{
   try {
        const result = await authService.handleFriendRequest(
            req.params.id,
            req.body.action,
            req.user.userId
        );

        return res.status(200).json(result);
    } catch (error) {
        next(error);
    }
}

module.exports = {sendRequest ,accept_Or_decline}