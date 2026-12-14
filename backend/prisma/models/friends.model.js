const prisma = require("../../src/config/prisma");
const {isUserOnline} =  require("../../src/services/presence.service");
//===============this is ali's part===========================================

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
    data: updates,
    include: {
      requester: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
          lastSeenAt: true,
        },
      },
    },
  });

  update_user.requester.isOnline = isUserOnline(update_user.requester.lastSeenAt)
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
    const  all = await prisma.friendship.findMany({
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
            lastSeenAt: true
          },
        },
      },
    });

    for (const user of all)
    {
      user.requester.isOnline = isUserOnline(user.requester.lastSeenAt);
    }
    return all;
}

const get_my_frinds = async(id)=>{

    const all = await prisma.friendship.findMany({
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
            lastSeenAt: true

          } 
        },
        addressee: {
            select: {
              id: true,
              username: true,
              firstName: true,
              lastName: true,
            lastSeenAt: true,
              avatarUrl: true,
          }, 
        },
      },
    });

     for (const user of all)
    {
      user.requester.isOnline = isUserOnline(user.requester.lastSeenAt);
      user.addressee.isOnline = isUserOnline(user.addressee.lastSeenAt);
    }
    return all;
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

