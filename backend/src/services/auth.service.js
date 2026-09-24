const {PrismaClient} = require("@prisma/client");
const { email } = require("zod");
const prisma = new PrismaClient();

const findUserByEmail = async(email) =>{
  return await prisma.user.findFirst({
    where:{
      email,
      IsDeleted: false,// soft delet fash ghadi tsyb delete user ghadi trdha ghir true safi
    }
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
      password: userData.password,
      firstName: userData.firstName,
      lastName: userData.lastName,
      gdprConsentAt: userData.gdprConsent ? new Date() : null,
    },
  });
};

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
};