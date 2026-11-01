const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userModel = require("../../prisma/models/user.model");

const registerUser = async({email, username, password, firstName, lastName, avatarUrl , gdprConsent}) =>{

  const existingUser = await userModel.findUserByEmail(email);
  if (existingUser) {
    throw { statusCode: 409, code: "EMAIL_EXISTS", message: "Email already registered" };
  }

  const existingUsername = await userModel.findUserByUsername(username);
  if (existingUsername) {
    throw { statusCode: 409, code: "USERNAME_EXISTS", message: "Username already taken" };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = await userModel.createUser({
    email,
    username,
    firstName,
    lastName,
    hashedPassword,
    gdprConsent
    // avatarUrl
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
    throw { statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid email or password" };
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw { statusCode: 401, code: "INVALID_CREDENTIALS", message: "Invalid email or password" };
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );

  return { user, token };
};

const getUserProfile = async (userId) => {
  const user = await userModel.findUserById(userId);
  if (!user) {
    throw { statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" };
  }
  return user;
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
};