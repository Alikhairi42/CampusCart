import { useState, useEffect } from 'react';
import { api } from '../../api';

function extractFriend(friendship, currentUserId) {
  const isRequester = String(friendship.requester?.id) === String(currentUserId);
  const friend = isRequester ? friendship.addressee : friendship.requester;
  if (!friend) return null;

  return { ...friend, friendshipId: friendship.id, isFriend: true };
}

export default function useFriendsData(currentUser) {
  const [friends, setFriends] = useState([]);

  useEffect(() => {
    if (!currentUser?.id) return;

    api.get('/friends')
      .then((res) => {
        const list = (res?.data || [])
          .map((item) => extractFriend(item, currentUser.id))
          .filter(Boolean);
        setFriends(list);
      })
      .catch(() => {});
  }, [currentUser?.id]);

  const updateFriend = (id, changes) => {
    setFriends((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)));
  };

  const handleToggleFriend = async (friendId) => {
    const target = friends.find((f) => f.id === friendId);
    if (!target) return;

    try {
      if (target.isFriend) {
        await api.delete(`/friends/${target.friendshipId || friendId}`);
        setFriends((prev) => prev.filter((friend) => friend.id !== friendId));
      } else {
        const res = await api.post('/friends/requests', { userId: friendId });
        updateFriend(friendId, { isFriend: true, friendshipId: res?.data?.id || null });
      }
    } catch {
      // ignore error
    }
  };

  const handleFriendAccepted = (acceptedUser) => {
    setFriends((prev) => {
      const alreadyAdded = prev.some((f) => f.id === acceptedUser.id);
      if (alreadyAdded) return prev;
      return [{ ...acceptedUser, isFriend: true }, ...prev];
    });
  };

  return {
    friends,
    handleToggleFriend,
    handleFriendAccepted,
  };
}
