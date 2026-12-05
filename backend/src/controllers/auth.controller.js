const authService = require("../services/auth.service");
const { authenticator } = require("otplib");
const QRcode = require("qrcode");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");
const {isUserOnline ,setUserPresence} =  require("../services/presence.service");

//===============this is ali's part===========================================

const register = async (req, res, next) => {
  try {
    const {
      email,
      password,
      username,
      firstName,
      lastName,
      avatarUrl,
      gdprConsent,
      phone,
    } = req.body;

    const { user, token } = await authService.registerUser({
      email,
      password,
      username,
      firstName,
      lastName,
      gdprConsent,
      avatarUrl,
      phone,
    });

    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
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
          avatarUrl: user.avatarUrl,
          isOnline: isUserOnline(user.lastSeenAt),
          phone: user.phone,
          twoFactorEnabled: Boolean(user.istwofactore),
        },
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const { user, token, flag } = await authService.loginUser(email, password);

    if (flag) {
      const tempToken = jwt.sign(
        { userId: user.id, email, purpose: "2FA_LOGIN" },
        process.env.JWT_SECRET,
        { expiresIn: "5m" },
      );

      res.cookie("2fa_token", tempToken, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
      });
    } else {
      res.cookie("token", token, {
        httpOnly: true,
        secure: true,
        sameSite: "strict",
        path: "/",
      });
    }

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
          avatarUrl: user.avatarUrl,
          phone: user.phone,
          campus: user.campus,
          isOnline: isUserOnline(user.lastSeenAt),
          twoFactorEnabled: Boolean(flag || user.istwofactore),
        },
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getUserProfile(req.user.userId);

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          phone: user.phone,
          bio: user.bio,
          campus: user.campus,
          firstName: user.firstName,
          lastName: user.lastName,
          avatarUrl: user.avatarUrl,
          isOnline: isUserOnline(user.lastSeenAt),
          twoFactorEnabled: Boolean(user.istwofactore),
          products: user.products,
        },
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    await setUserPresence(req.user.userId, false);
    res.clearCookie("token", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
    res.status(200).json({
      success: true,
    });
  } catch (error) {
    console.error("Logout error:", error);
    next(error);
  }
};

const generate2FA = async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const secret = authenticator.generateSecret();
    await authService.generateTwoFactorSecret(userId, secret);

    const otpauth = authenticator.keyuri(req.user.email, "CampusCart", secret);

    const qrcode = await QRcode.toDataURL(otpauth);
    res.json({ 
      success: true, 
      data: { 
        qrcode, 
        secret } 
    });
  } catch (error) {
    console.error("generate2FA :", error);
    next(error);
  }
};

const enable2FA = async (req, res, next) => {
  try {
    const { code } = req.body;
    const user = await authService.getUserProfile(req.user.userId);
    if (!user.twoFactorSecret) {
        throw new AppError("Two-factor authentication secret not found",400,"2FA_NOT_SETUP",
      );
    }

    const secret = user.twoFactorSecret;
    const isValid = authenticator.check(code, secret);
    if (!isValid)
      throw new AppError("Invalid verification code", 401, "INVALID_2FA_CODE");

    const data = {
      istwofactore: true,
    };
    await authService.setUp2FA(req.user.userId, data);
    res.status(200).json({
      success: true,
      message: "2FA enabled successfully",
    });
  } catch (error) {
    console.error("enable2fa", error);
    next(error);
  }
};

const verify_2fa_login = async (req, res, next) => {
  try {
    const { code } = req.body;
    const user = await authService.getUserProfile(req.user.userId);
    if (!user.istwofactore) {
      throw new AppError("Two-factor authentication is not enabled",400,"2FA_NOT_ENABLED",);
    }

    const secret = user.twoFactorSecret;
    const isValid = authenticator.check(code, secret);

    if (!isValid)
      throw new AppError("Invalid verification code", 401, "INVALID_2FA_CODE");

    const email = req.user.email;
    const token = jwt.sign(
      { userId: user.id, email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN },
    );
    const updatedUser = await setUserPresence(user.id, true);

    res.clearCookie("2fa_token", {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      path: "/",
    });
    res.cookie("token", token, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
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
          avatarUrl: user.avatarUrl,
          isOnline: isUserOnline(updatedUser.lastSeenAt),
          phone: user.phone,
          twoFactorEnabled: true,
        },
      },
    });
  } catch (error) {
    console.error("verify_2fa_login", error);
    next(error);
  }
};

const disable2FA = async (req, res, next) => {
  try {
    const { password, code } = req.body;
    await authService.disableTwoFactor(req.user.userId, password, code);

    res.status(200).json({
      success: true,
      message: "2FA has been disabled successfully",
    });
  } catch (error) {
    console.error("disable2FA", error);
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  generate2FA,
  enable2FA,
  verify_2fa_login,
  disable2FA,
};
