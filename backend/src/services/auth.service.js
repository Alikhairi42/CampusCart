const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError")
const userModel = require("../../prisma/models/user.model");
const { user } = require("../config/prisma");

//===============this is ali's part===========================================

const registerUser = async({email, username, password, firstName, lastName, avatarUrl , gdprConsent}) =>{
  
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
    avatarUrl
  });

  const token = jwt.sign(
    { userId: newUser.id, email: newUser.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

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
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  console.log(user)
  const flag = user.istwofactore
  console.log("wahd login", flag);
  return { user, token ,flag};
};

const getUserProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND") ;
  }
  return user;
};

const setUp2FA = async(id,update,flag)=>{
  try{
    if(!flag)
      await userModel.updateUser(id,update);
    else{
      await userModel.updateUser(id,update);
    }
  }catch(error){
    if(error.code === "P2025")
      throw new AppError("User not found", 404,"USER_NOT_FOUND")
  }
}

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  setUp2FA,
};