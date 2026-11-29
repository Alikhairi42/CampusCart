const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { authenticator } = require("otplib");
const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");

//===============this is ali's part===========================================

const registerUser = async({email, username, password, firstName, lastName, avatarUrl , gdprConsent, phone}) =>{
  
  const existingUser = await userModel.findUserByEmail(email);
  if (existingUser) {
    throw new AppError("Email already registered", 409, "EMAIL_EXISTS");
  }

  const existingUsername = await userModel.findUserByUsername(username);
  if (existingUsername) {
    throw new AppError("Username already taken", 409, "USERNAME_EXISTS");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await userModel.createUser({
    email,
    username,
    firstName,
    lastName,
    hashedPassword,
    gdprConsent,
    avatarUrl,
    phone
  });

  const token = jwt.sign(
    { userId: newUser.id, email: newUser.email, purpose: "ACCESS" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  await userModel.updateUser(newUser.id, {
    isOnline: true,
    lastSeenAt: null,
  });
  newUser.isOnline = true;

  return { user: newUser, token };
};

const loginUser = async (email, password) => {

  const user = await userModel.findUserByEmail(email);
  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }
  
  const token = jwt.sign(
    { userId: user.id, email: user.email, purpose: "ACCESS" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  const flag = user.istwofactore
  if (!flag) {
    await userModel.updateUser(user.id, {
      isOnline: true,
      lastSeenAt: null,
    });
    user.isOnline = true;
  }
  return { user, token ,flag};
};

const setUserPresence = async (userId, isOnline) => {
  try {
    let lastSeenAt = null;
    if (!isOnline) {
      lastSeenAt = new Date();
    }
    return await userModel.updateUser(userId, {
      isOnline,
      lastSeenAt
    });
  } catch (error) {
    if (error.code === "P2025")
      throw new AppError("User not found", 404, "USER_NOT_FOUND");

    throw error;
  }
};

const getUserProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND") ;
  }
  for (const product of user.products) {
    product.price = Number(product.price);
  }
  return user;
};

const setUp2FA = async(id,update)=>{
  try{
    await userModel.updateUser(id,update);
  }catch(error){
    if(error.code === "P2025")
      throw new AppError("User not found", 404,"USER_NOT_FOUND")
    throw error;
  }
}

const disableTwoFactor = async (userId, password, code) => {
  const user = await userModel.findUserForTwoFactorDisable(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (!user.istwofactore || !user.twoFactorSecret) {
    throw new AppError("Two-factor authentication is not enabled", 400, "2FA_NOT_ENABLED");
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    throw new AppError("Incorrect password", 401, "INVALID_CREDENTIALS");
  }

  if (!authenticator.check(code, user.twoFactorSecret)) {
    throw new AppError("Invalid verification code", 400, "INVALID_2FA_CODE");
  }

  try {
    await userModel.updateUser(userId, {
      istwofactore: false,
      twoFactorSecret: null,
    });
  } catch (error) {
    if (error.code === "P2025") {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }
    throw error;
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  setUp2FA,
  disableTwoFactor,
  setUserPresence,
};