import { useState, useEffect } from 'react';
import { api } from '../../api';

const mapFriendships = (rawFriendships, currentUserId) =>
  rawFriendships
    .map((friendship) => {
      const isRequester = String(friendship.requester?.id) === String(currentUserId);
      const friend = isRequester ? friendship.addressee : friendship.requester;
      if (!friend) return null;
      return { ...friend, friendshipId: friendship.id, isFriend: true, isFollowing: true };
    })
    .filter(Boolean);

export default function useFriendsData(currentUser) {
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [friendsError, setFriendsError] = useState('');

  useEffect(() => {
    if (!currentUser?.id) return;

    setLoadingFriends(true);
    setFriendsError('');
    api.get('/friends')
      .then((res) => setFriends(mapFriendships(res?.data || [], currentUser.id)))
      .catch((err) => setFriendsError(err.message))
      .finally(() => setLoadingFriends(false));
  }, [currentUser?.id]);

  const handleToggleFriend = async (friendId) => {
    const friend = friends.find((item) => item.id === friendId);
    if (!friend) return;

    const nextState = !friend.isFriend;
    const previousFriends = friends;
    setFriendsError('');
    setFriends(friends.map((item) =>
      item.id === friendId ? { ...item, isFriend: nextState, isFollowing: nextState } : item
    ));

    try {
      const res = await (nextState
        ? api.post('/friends/requests', { userId: friendId })
        : api.delete(`/friends/${friend.friendshipId || friendId}`));
      if (nextState && res?.data?.id) {
        setFriends((prev) => prev.map((item) =>
          item.id === friendId ? { ...item, friendshipId: res.data.id } : item
        ));
      }
    } catch (err) {
      setFriends(previousFriends);
      setFriendsError(err.message);
    }
  };

  const handleFriendAccepted = (acceptedUser) => {
    setFriends((prev) =>
      prev.some((friend) => friend.id === acceptedUser.id)
        ? prev
        : [{ ...acceptedUser, isFriend: true, isFollowing: true }, ...prev]
    );
  };

  const handleFriendRollback = (userId) => {
    setFriends((prev) => prev.filter((friend) => friend.id !== userId));
  };

  return {
    friends,
    loadingFriends,
    friendsError,
    handleToggleFriend,
    handleFriendAccepted,
    handleFriendRollback,
  };
}
