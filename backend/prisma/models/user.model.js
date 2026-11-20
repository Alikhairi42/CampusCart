const { last } = require("lodash");
const prisma = require("../../src/config/prisma");
const { email } = require("zod");

//.........................................// abdellah ma tqish hena 
//===============this is ali's part===========================================
const findUserByEmail = async(email) =>{
  return await prisma.user.findFirst({
    where:{
      email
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
  const update_user = await prisma.user.update({
    where: { id },
    data: updates
  });
  return update_user;
};



//===================this is salah's part=======================
const findFullUserData = async (id) => {
  const data = await prisma.user.findUnique({
    where: { id },
    select :{
      id:true,
      firstName: true,
      lastName: true,
      username: true,
      email: true,
      phone: true,
      avatarUrl: true,
      campus: true,
      products: true,
      messages: true,
      notifications: true,
      friendshipsSent :{
        select :{
          id : true,
          status: true,
          createdAt : true,
          updatedAt : true,
          addresseeId : true
        }
      },
       friendshipsReceived :{
        select :{
          id : true,
          status: true,
          createdAt : true,
          updatedAt : true,
          addresseeId : true
        }
      }
    }
  });
  return data;
};

const checkUserIfExists = async (id) =>
{
  const user = await prisma.user.findUnique({
    where :{
      id : id
    }
  });
  return user;
}
const friends = async (userId) =>
{
  const friends = await prisma.friendship.findMany({
    where: {
      status: "ACCEPTED",
      OR: [
        { requesterId: userId },
        { addresseeId: userId }
      ]
    },
    include: {
      requester: {
        select :
        {

          id: true,
          firstName : true,
          lastName: true,
          avatarUrl: true,
          isOnline: true
        }
      },
      addressee:
      {
        select :
        {
          id: true,
          firstName : true,
          lastName: true,
          avatarUrl: true,
          isOnline: true
        }
      }
    }
  });
  return friends;
}



module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  findUserByUsername,
  findFullUserData,
  checkUserIfExists,
  friends
};