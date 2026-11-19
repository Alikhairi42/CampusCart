const { success, INVALID } = require("zod");
const authService = require("../services/auth.service");
const { authenticator } = require("otplib");
const  QRcode  = require("qrcode");
const AppError = require("../utils/AppError");
const { flatMapDepth } = require("lodash");

const register = async(req, res, next) =>{
  try {
    const {email, password, username, firstName, lastName, avatarUrl, gdprConsent} = req.body;

    const { user, token } = await authService.registerUser({
      email,
      password,
      username,
      firstName,
      lastName,
      gdprConsent,
      avatarUrl
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: false, // 3la wd test
      path: "/",
    });

    res.status(201).json({
          success: true,
          data: {
            user: {
              id: user.id,
              email: user.email,
              username: user.username,
              firstName: user.firstName,
              lastName: user.lastName,
              avatarUrl: user.avatarUrl
            },
          },
        });

  }catch (error) {
    console.error("Register error:", error);
    next(error);
  }
};

const login = async(req,res,next)=>{
  try{
    const {email, password} = req.body;

    const { user, token , flag} = await authService.loginUser(email, password);

   res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      path: "/",
    });

    res.status(200).json({
      success: true,
      data: {
        user: {
          requires2fa: flag,
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl
        },
      },
    });
  }catch (error) {
    console.error("Login error:", error);
    next(error);
  }
};

const getMe = async (req, res,next) => {
  try {
    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl
        },
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    next(error);
  }
};

const logout = async (req, res, next)=> {
  try{
      res.clearCookie("token",{
        httpOnly: true,
        secure: true,
        path: "/",
    });
    res.status(200).json({
      success: true,
    });
    }catch(error){
      console.error("Logout error:",error);
      next(error)
    }
}

const generate2FA = async(req, res, next)=>{
  try{
      
      const userId = req.user.userId;
      const secret = authenticator.generateSecret();
      console.log(secret);
      const data = {
        twoFactorSecret: secret
      }
      await authService.setUp2FA(userId,data,false);

      const otpauth = authenticator.keyuri(req.user.email, "CampusCart", secret);

      const qrcode = await QRcode.toDataURL(otpauth);      
      res.json({ success: true, data: { qrcode, secret }});

  }catch(error){
    console.error("generate2FA :",error);
    next(error);
  }
}

const enable2FA = async(req, res, next)=>{
  try{

    const { code } = req.body;
    const user = await authService.getUserProfile(req.user.userId)
    if (!user.twoFactorSecret) {
      throw new AppError("2FA_NOT_SETUP", 400, "2FA secret not found");
    }

    const secret = user.twoFactorSecret;
    console.log(secret);
    const isValid = authenticator.check(code, secret);
    if(!isValid)
      throw new AppError("2FA_ALREADY_ENABLED", 401,"2FA_ALREADY_ENABLED_OR_NOT_CORRECT")
    
    const data = {
      istwofactore: true
    }
    await authService.setUp2FA(req.user.userId,data,true)
    res.status(200).json({
      "success": true,
      "message": "2FA enabled successfully"
    });
    
  }catch(error){
    console.error("enable2fa" , error);
    next(error);
  }
}

const verify_2fa_login = async (req,res,next)=>{
  try{
    const { code } = req.body;
    const user = await authService.getUserProfile(req.user.userId)
    const secret = user.twoFactorSecret;
    console.log(secret);
    const isValid = authenticator.check(code, secret);

    if(!isValid)
      throw new AppError("2FA_ALREADY_ENABLED", 401,"2FA_ALREADY_ENABLED_OR_NOT_CORRECT")


    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl
        },
      },
    });


  }catch(error){
    console.error("verify_2fa_login", error)
    next(error)
  }
}

module.exports = { register, login, getMe ,logout ,generate2FA ,enable2FA, verify_2fa_login};