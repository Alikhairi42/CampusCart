const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { authenticator } = require("otplib");
const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");
const { setUserPresence } = require("./presence.service");

//===============this is ali's part===========================================

const registerUser = async({email, username, password, firstName, lastName, avatarUrl , gdprConsent, phone}) =>{
  
  const existingUser = await userModel.FindUniqueUser({ email });
  if (existingUser) {
    throw new AppError("Email already registered", 409, "EMAIL_EXISTS");
  }

  const existingUsername = await userModel.FindUniqueUser({ username });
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
  const updatedUser = await setUserPresence(newUser.id, true);

  return { user: updatedUser, token };
};

const loginUser = async (email, password) => {

  const user = await userModel.FindUniqueUser({ email });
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

  let updatedUser = user;
  const flag = user.istwofactore
  let authenticatedUser = user;
  if (!flag) {
    authenticatedUser = await setUserPresence(user.id, true);
  }
  return { user: authenticatedUser, token ,flag};
};


//=============salah edited this part========================//
const getUserProfile = async (userId) => {
  const user = await userModel.findUserById( userId );
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND") ;
  }
  for (const product of user.products) {
    product.price = Number(product.price);
  }
  return user;
};
//===========================================================//


const setUp2FA = async(id,update)=>{
  try{
    await userModel.updateUser(id,update);
  }catch(error){
    if(error.code === "P2025")
      throw new AppError("User not found", 404,"USER_NOT_FOUND")
    throw error;
  }
}

const generateTwoFactorSecret = async (userId, secret) => {
  const updatedCount = await userModel.setTwoFactorSecretIfDisabled(userId, secret);
  if (updatedCount > 0) {
    return;
  }

  const user = await userModel.findUserForTwoFactorDisable(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  if (user.istwofactore) {
    throw new AppError("Two-factor authentication is already enabled", 409, "2FA_ALREADY_ENABLED");
  }
  throw new AppError("Could not generate two-factor authentication secret", 409, "2FA_SETUP_CONFLICT");
};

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
  generateTwoFactorSecret,
  disableTwoFactor
};