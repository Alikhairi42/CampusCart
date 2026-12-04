import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { parseApiError } from '../../context';
import { buildProductFormData } from '../../utils/productForm';
import { api } from '../../api';
import usePublicProfile from './usePublicProfile';

const mapFriendships = (rawFriendships, currentUserId) =>
  rawFriendships
    .map((f) => {
      const isRequester = String(f.requester?.id) === String(currentUserId);
      const friend = isRequester ? f.addressee : f.requester;
      if (!friend) return null;
      return { ...friend, friendshipId: f.id, isFriend: true, isFollowing: true };
    })
    .filter(Boolean);

/**
 * Fetches and manages profile friends, listings, and public profile data.
 */
export default function useProfileData({ id, isOwnProfile, currentUser }) {
  const { t } = useTranslation();
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [friendsError, setFriendsError] = useState('');
  const [myListings, setMyListings] = useState(() => currentUser?.products || []);

  const publicState = usePublicProfile(id, currentUser?.id);

  useEffect(() => {
    if (currentUser?.products) setMyListings(currentUser.products);
  }, [currentUser?.products]);

  useEffect(() => {
    if (!isOwnProfile || !currentUser?.id) return;
    setLoadingFriends(true);
    setFriendsError('');
    api.get('/friends')
      .then((res) => setFriends(mapFriendships(res?.data || [], currentUser.id)))
      .catch((err) => setFriendsError(err.message))
      .finally(() => setLoadingFriends(false));
  }, [isOwnProfile, currentUser?.id, t]);

  const handleToggleFriend = async (friendId) => {
    const friend = friends.find((f) => f.id === friendId);
    if (!friend) return;
    const nextState = !friend.isFriend;
    const oldFriends = friends;
    setFriendsError('');
    setFriends(friends.map((f) => (f.id === friendId ? { ...f, isFriend: nextState, isFollowing: nextState } : f)));
    try {
      const res = await (nextState
        ? api.post('/friends/requests', { userId: friendId })
        : api.delete(`/friends/${friend.friendshipId || friendId}`));
      if (nextState && res?.data?.id) {
        setFriends((prev) => prev.map((f) => (f.id === friendId ? { ...f, friendshipId: res.data.id } : f)));
      }
    } catch (err) {
      setFriends(oldFriends);
      setFriendsError(err.message);
    }
  };

  const handleFriendAccepted = (acceptedUser) => {
    setFriends((prev) =>
      prev.some((f) => f.id === acceptedUser.id)
        ? prev
        : [{ ...acceptedUser, isFriend: true, isFollowing: true }, ...prev]
    );
  };

  const handleFriendRollback = (userId) => {
    setFriends((prev) => prev.filter((f) => f.id !== userId));
  };

  const handleSaveProduct = async (p) => {
    const payload = typeof FormData !== 'undefined' && p instanceof FormData ? p : buildProductFormData(p);
    try {
      const res = await api.post('/products', payload);
      const newProd = res?.data;
      if (newProd) setMyListings((prev) => [newProd, ...prev]);
      return { success: true, data: newProd };
    } catch (err) {
      return parseApiError(err);
    }
  };

  const handleDeleteListing = async (itemOrId) => {
    const listingId = itemOrId?.id || itemOrId;
    if (!listingId) return;
    try {
      await api.delete(`/products/${listingId}`);
      setMyListings((prev) => prev.filter((item) => item.id !== listingId));
    } catch {
      // network error
    }
  };

  return {
    friends,
    loadingFriends,
    friendsError,
    myListings,
    ...publicState,
    handleToggleFriend,
    handleFriendAccepted,
    handleFriendRollback,
    handleSaveProduct,
    handleDeleteListing,
  };
}
