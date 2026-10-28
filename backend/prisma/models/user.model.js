const prisma = require("../../src/config/prisma");

//.........................................// abdellah ma tqish hena 

const findUserByEmail = async(email) =>{
  return await prisma.user.findFirst({
    where:{
      email
      // isDeleted: false,// soft delet fash ghadi tsyb delete user ghadi trdha ghir true safi
    }
  });
};

const findUserByUsername = async (username) => {
  return await prisma.user.findUnique({
    where: { username: username },
  });
};
const findUserById = async(id) =>{
    return await prisma.user.findUnique({
      where: {id},
    })
};


const createUser = async (userData) => {
  return await prisma.user.create({
    data: {
      email: userData.email,
      username: userData.username,
      passwordHash: userData.hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      gdprConsentAt: userData.gdprConsent ? new Date() : null,
      avatarUrl : userData.avatarUrl
    },
  });
};

const updateUser = async (id, updates) => {
  return await prisma.user.update({
    where: { id },
    data: updates
  });
};


const findFullUserData = async (id) => {
  const data = await prisma.user.findUnique({
    where: { id },
    include: {
      products: true,
      messages: true,
      transactionsAsBuyer: true,
      notifications: true,
    },
  });
  return data;
};

module.exports = {
  findFullUserData,
};


module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  findUserByUsername,
  findFullUserData
};