const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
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
  let newUser;  
  try {
    newUser = await userModel.createUser({
      email,
      username,
      firstName,
      lastName,
      hashedPassword,
      gdprConsent,
      avatarUrl,
      phone
    });
  }
  catch (error) {
    if (error && error.code === "P2002")  {
      throw new AppError("Email or username already exists", 409, "EMAIL_OR_USERNAME_EXISTS");
    }
    throw error;
  }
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
    { userId: user.id, email, purpose: "ACCESS" },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  const authenticatedUser = await setUserPresence(user.id, true);
  return { user: authenticatedUser, token };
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


module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};