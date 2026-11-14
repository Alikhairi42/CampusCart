const { success } = require("zod");
const authService = require("../services/auth.service");
const { authenticator } = require("otplib");
const  QRcode  = require("qrcode");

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

   const { user, token } = await authService.loginUser(email, password);

   res.cookie("token", token, {
      httpOnly: true,
      secure: false,
      path: "/",
    });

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
      succes: true,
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

      await authService.setUp2FA(userId, secret);

      const otpauth = authenticator.keyuri(req.user.email, "CampusCart", secret);

      const qrcode = await QRcode.toDataURL(otpauth);
      
      res.json({ success: true, data: { qrcode, secret }});

  }catch(error){
    console.error("generate2FA :",error);
    next(error);
  }
}

module.exports = { register, login, getMe ,logout ,generate2FA };