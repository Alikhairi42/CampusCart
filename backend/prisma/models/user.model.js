const prisma = require("../../src/config/prisma");

//===============this is ali's part===========================================
const FindUniqueUser = async (where) => {
  return await prisma.user.findUnique({
    where,
  });
};

const findUserById = async(id) =>{
    return await prisma.user.findUnique({
      where: {id},
      include :{
        products : {
          include : {
            images: true
          }
        }
      }
    })
};

const findUserForTwoFactorDisable = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      passwordHash: true,
      twoFactorSecret: true,
      istwofactore: true,
    },
  });
};

const setTwoFactorSecretIfDisabled = async (id, secret) => {
  const result = await prisma.user.updateMany({
    where: { id, istwofactore: false },
    data: { twoFactorSecret: secret },
  });
  return result.count;
};


const createUser = async (userData) => {
  return await prisma.user.create({
    data: {
      email: userData.email,
      username: userData.username,
      passwordHash: userData.hashedPassword,
      firstName: userData.firstName,
      lastName: userData.lastName,
      phone: userData.phone || null,
      gdprConsentAt: userData.gdprConsent ? new Date() : null,
      avatarUrl : userData.avatarUrl
    },
  });
};

const updateUser = async (id, updates) => {
  const update_user = await prisma.user.update({
    where: { id },
    data: updates
  });
  return update_user;
};



module.exports = {
  FindUniqueUser,
  findUserById,
  findUserForTwoFactorDisable,
  setTwoFactorSecretIfDisabled,
  createUser,
  updateUser
};