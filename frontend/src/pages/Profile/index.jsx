import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Settings, LogOut, Pencil, MapPin } from 'lucide-react';
import { Header } from '../../components';
import { useAuth, parseApiError } from '../../context';
import { Avatar, Button, Card } from '../../components/ui';
import {
  apiGetMyFriends,
  apiSendFriendRequest,
  apiRemoveFriend,
  apiCreateProduct,
  apiDeleteProduct,
} from '../../api';

import ProfileListings from './ProfileListings';
import ProfileFriends from './ProfileFriends';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';
import EditProfileModal from './EditProfileModal';

export default function Profile() {
  const { t } = useTranslation();
  const { user, loading, logout } = useAuth();

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);
  const [friendsError, setFriendsError] = useState('');
  const [myListings, setMyListings] = useState(() => user?.products || []);

  useEffect(() => {
    if (user?.products) {
      setMyListings(user.products);
    }
  }, [user?.products]);

  useEffect(() => {
    if (!user?.id) return;
    setLoadingFriends(true);
    setFriendsError('');
    apiGetMyFriends()
      .then((res) => {
        if (!res.ok) {
          setFriendsError(res.data?.error?.message || res.data?.message || t('errors.generic'));
          return;
        }
        // Backend returns friendship records: { id, requester: {...}, addressee: {...} }
        // Extract the actual friend (the one who is NOT the current user)
        const rawFriendships = res.data?.data || [];
        const list = rawFriendships
          .map((f) => {
            const isRequester = String(f.requester?.id) === String(user.id);
            const friend = isRequester ? f.addressee : f.requester;
            if (!friend) return null;
            return {
              ...friend,
              friendshipId: f.id,
              isFriend: true,
              isFollowing: true,
            };
          })
          .filter(Boolean);
        setFriends(list);
      })
      .catch(() => {
        setFriendsError(t('errors.networkError'));
      })
      .finally(() => setLoadingFriends(false));
  }, [user?.id, t]);

  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;

  const handleToggleFriend = async (friendId) => {
    const friend = friends.find((f) => f.id === friendId);
    if (!friend) return;

    const nextState = !friend.isFriend;
    const oldFriends = friends;

    setFriendsError('');
    setFriends(
      friends.map((f) =>
        f.id === friendId ? { ...f, isFriend: nextState, isFollowing: nextState } : f
      )
    );
    try {
      const res = await (nextState
        ? apiSendFriendRequest(friendId)
        : apiRemoveFriend(friend.friendshipId || friendId));

      if (!res?.ok) {
        setFriends(oldFriends);
        setFriendsError(res?.data?.error?.message || res?.data?.message || t('errors.generic'));
      } else if (nextState && res.data?.data?.id) {
        setFriends((prev) =>
          prev.map((f) => (f.id === friendId ? { ...f, friendshipId: res.data.data.id } : f))
        );
      }
    } catch {
      setFriends(oldFriends);
      setFriendsError(t('errors.networkError'));
    }
  };

  const handleFriendAccepted = (acceptedUser) => {
    setFriends((prev) => {
      if (prev.some((f) => f.id === acceptedUser.id)) return prev;
      return [{ ...acceptedUser, isFriend: true, isFollowing: true }, ...prev];
    });
  };

  const handleFriendRollback = (userId) => {
    setFriends((prev) => prev.filter((f) => f.id !== userId));
  };

  const handleSaveProduct = async (p) => {
    let payload = p;
    if (!(typeof FormData !== 'undefined' && p instanceof FormData)) {
      const formData = new FormData();
      formData.append('title', p.title);
      formData.append('price', p.price);
      formData.append('categoryId', p.categoryId);
      formData.append('location', p.location || 'RABAT');
      formData.append('description', p.description || '');

      p.images?.forEach((img) => {
        formData.append('images', img.file || img);
      });
      payload = formData;
    }

    try {
      const res = await apiCreateProduct(payload);
      if (res.ok) {
        const newProd = res.data?.data;
        if (newProd) {
          setMyListings((prev) => [newProd, ...prev]);
        }
        return { success: true, data: newProd };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, message: t('errors.networkError') };
    }
  };

  const handleDeleteListing = async (itemOrId) => {
    const id = itemOrId?.id || itemOrId;
    if (!id) return;
    try {
      const res = await apiDeleteProduct(id);
      if (res.ok) {
        setMyListings((prev) => prev.filter((item) => item.id !== id));
      }
    } catch {
      // network error
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <Card className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="shrink-0">
            <Avatar
              size="2xl"
              src={user.avatarUrl}
              alt={`${user.firstName || ''} ${user.lastName || ''}`}
            />
          </div>

          <div className="flex-grow text-center sm:text-left rtl:sm:text-right">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {user.firstName} {user.lastName}
            </h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1.5">
                <Mail size={14} className="text-slate-400" /> {user.email}
              </span>
              {user.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone size={14} className="text-slate-400" /> {user.phone}
                </span>
              )}
              {user.campus && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-slate-400" />{' '}
                  {t(`campuses.${user.campus.toLowerCase()}`)}
                </span>
              )}
            </div>
            {user.bio && (
              <p className="text-sm text-slate-600 mt-2 text-center sm:text-left rtl:sm:text-right">
                {user.bio}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              icon={<Pencil size={14} />}
              onClick={() => setIsEditProfileOpen(true)}
              className="bg-indigo-50 border-indigo-100 hover:bg-indigo-100 text-indigo-600 font-bold"
            >
              {t('profile.editProfile')}
            </Button>

            <Button
              variant="outline"
              size="icon"
              icon={<Settings size={18} />}
              onClick={() => setIsSettingsOpen(true)}
              title={t('profile.accountSettings')}
            />

            <Button
              variant="outline"
              size="icon"
              icon={<LogOut size={18} />}
              onClick={logout}
              className="hover:bg-rose-50 text-rose-500 hover:border-rose-200"
              title={t('profile.logOut')}
            />
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 xl:col-span-4">
            <ProfileFriends
              friends={friends}
              loading={loadingFriends}
              error={friendsError}
              onToggleFriend={handleToggleFriend}
              onFriendAccepted={handleFriendAccepted}
              onFriendRollback={handleFriendRollback}
            />
          </div>

          <div className="lg:col-span-7 xl:col-span-8">
            <ProfileListings
              listings={myListings}
              onNewListing={() => setIsAddProductOpen(true)}
              onDeleteListing={handleDeleteListing}
            />
          </div>
        </div>
      </main>

      <EditProfileModal isOpen={isEditProfileOpen} onClose={() => setIsEditProfileOpen(false)} />
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAdd={handleSaveProduct}
      />
    </div>
  );
}