const prisma = require("../../src/config/prisma");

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
  // console.log(updates)
  const update_user = await prisma.user.update({
    where: { id },
    data: updates
  });
  return update_user;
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

const checkship = async(sender, recv)=>{
  const check = await prisma.findFirst({
    where:{
      OR:[
        {requesterId: sender, addresseeId: recv},
        {requesterId: recv, addresseeId: sender}
      ],
    },
  });
};

const createFriendship = async(sender, recv, status) =>{
  await prisma.friendship.create({
    data:{
      requesterId: sender,
      addresseeId: recv,
      status: status
    }
  });
};

//===================this is salah's part=======================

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
  findFullUserData,
};


module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  updateUser,
  findUserByUsername,
  findFullUserData,
  checkUserIfExists,
  friends,
  checkship,
  createFriendship,
};