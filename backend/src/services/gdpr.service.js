const userModel = require("../../prisma/models/user.model");
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");

const getConsent = async (id) => {

    const user = await userModel.findUserById(id);
    if (!user)
        {
            throw new AppError("User not found", 404, "USER_NOT_FOUND");
        }
    return user;
};


const Exportdata = async (id) =>{
    const user = await userModel.findFullUserData(id);
    if (!user)
        {
            throw new AppError("User not found", 404, "USER_NOT_FOUND");
        }
    return user;
}

module.exports = {getConsent, Exportdata};
