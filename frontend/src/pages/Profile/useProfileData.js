import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { parseApiError } from '../../context';
import { buildProductFormData } from '../../utils/productForm';
import {
  apiGetMyFriends,
  apiSendFriendRequest,
  apiRemoveFriend,
  apiCreateProduct,
  apiDeleteProduct,
} from '../../api';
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
    apiGetMyFriends()
      .then((res) => {
        if (!res.ok) {
          setFriendsError(res.data?.error?.message || res.data?.message || t('errors.generic'));
          return;
        }
        setFriends(mapFriendships(res.data?.data || [], currentUser.id));
      })
      .catch(() => setFriendsError(t('errors.networkError')))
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
        ? apiSendFriendRequest(friendId)
        : apiRemoveFriend(friend.friendshipId || friendId));
      if (!res?.ok) {
        setFriends(oldFriends);
        setFriendsError(res?.data?.error?.message || res?.data?.message || t('errors.generic'));
      } else if (nextState && res.data?.data?.id) {
        setFriends((prev) => prev.map((f) => (f.id === friendId ? { ...f, friendshipId: res.data.data.id } : f)));
      }
    } catch {
      setFriends(oldFriends);
      setFriendsError(t('errors.networkError'));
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
      const res = await apiCreateProduct(payload);
      if (res.ok) {
        const newProd = res.data?.data;
        if (newProd) setMyListings((prev) => [newProd, ...prev]);
        return { success: true, data: newProd };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, message: t('errors.networkError') };
    }
  };

  const handleDeleteListing = async (itemOrId) => {
    const listingId = itemOrId?.id || itemOrId;
    if (!listingId) return;
    try {
      const res = await apiDeleteProduct(listingId);
      if (res.ok) setMyListings((prev) => prev.filter((item) => item.id !== listingId));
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
