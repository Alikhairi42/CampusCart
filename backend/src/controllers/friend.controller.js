const AppError = require("../utils/AppError");
const authService = require("../services/friend.service");

const sendRequest = async(req, res, next)=>{
    try{
        const newship = await authService.sendFriendRequest(req.user.userId, req.body.userId)
        res.status(200).json({
            success: true,
            data: newship,
        });

    }catch(error){
        console.error("sendRequest :", error);
        next(error);    
    }
}

module.exports = { sendRequest }