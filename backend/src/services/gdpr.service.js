const userModel = require("../../prisma/models/user.model");
const prisma = require("../config/prisma");
const AppError = require("../utils/AppError");
const bcrypt = require("bcrypt");
const gdprModel = require("../../prisma/models/gdpr.model");

const getConsent = async (id) => {

    const user = await userModel.findUserById(id);
    if (!user)
        {
            throw new AppError("User not found", 404, "USER_NOT_FOUND");
        }
    return user;
};


const Exportdata = async (id, password) =>{
    const user = await gdprModel.findFullUserData(id);
    if (!user)
        {
            throw new AppError("User not found", 404, "USER_NOT_FOUND");
        }
    await gdprModel.creategdprrequest(id, "EXPORT", "COMPLETED");
    return user;
}

const DeleteAccount = async (id, password)=>{
    const user = await userModel.findUserById(id);
    if (!user)
    {
        throw new AppError("User not found or deleted", 404, "NOT_FOUND");
    }
    if (!password)
    {
        await gdprModel.creategdprrequest(id, "DELETE", "FAILED");
        throw new AppError("Enter a password", 400, "NO_PASSWORD");
    }
    const verified = await bcrypt.compare(password, user.passwordHash); 
    if (!verified)
    {
        await gdprModel.creategdprrequest(id, "DELETE", "FAILED");
        throw new AppError("Invalid password", 401, "NO_MATCH");
    }
    await gdprModel.creategdprrequest(id, "DELETE", "COMPLETED");
    return (await gdprModel.deleteuser(id));
}
module.exports = {getConsent, Exportdata, DeleteAccount };
