const prisma = require("../../src/config/prisma");


const checkship = async(sender, recv)=>{
  const check = await prisma.friendship.findFirst({
    where:{
      OR:[
        {requesterId: sender, addresseeId: recv},
        {requesterId: recv, addresseeId: sender}
      ],
    },
  });
  return check;
};

const createFriendship = async(sender, recv, status) =>{
  return await prisma.friendship.create({
    data:{
      requesterId: sender,
      addresseeId: recv,
      status: status
    }
  });
};

const updateFriend = async (id, updates) => {
  const update_user = await prisma.friendship.update({
    where: { id },
    data: updates
  });
  return update_user;
};

const findFriendById = async(id) =>{
    return await prisma.friendship.findUnique({
      where: {id},
    })
};

const findFriendshipForRemoval = async (id, userId) => {
  const friendshipById = await prisma.friendship.findUnique({
    where: { id },
  });
  if (friendshipById) {
    return friendshipById;
  }

  return await prisma.friendship.findFirst({
    where: {
      OR: [
        { requesterId: userId, addresseeId: id },
        { requesterId: id, addresseeId: userId },
      ],
    },
  });
};

const deleteFriend = async(id)=>{
    await prisma.friendship.delete({
        where: {id},
    })
}

const getpendigrequest = async(id)=>{
    return await prisma.friendship.findMany({
      where: {
        addresseeId: id,
        status: "PENDING",
      },
      include: {
        requester: {
          select:{
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            isOnline: true,
          },
        },
      },
    });
}

const get_my_frinds = async(id)=>{

    return await prisma.friendship.findMany({
      where:{
        status: "ACCEPTED",
        OR:[
          { addresseeId: id },
          { requesterId: id }
        ]
      },
      include:{
        requester: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatarUrl: true,
            isOnline: true,
          } 
        },
        addressee: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
              avatarUrl: true,
              isOnline: true,
          }, 
        },
      },
    });
}


module.exports = {
  createFriendship,
  checkship,
  updateFriend,
  findFriendById,
  findFriendshipForRemoval,
  deleteFriend,
  getpendigrequest,
  get_my_frinds,
};

