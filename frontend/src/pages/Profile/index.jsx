import React, { useState, useEffect, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Settings, LogOut, Pencil } from 'lucide-react';
import { Header } from '../../components';
import { useAuth, readImageAsDataUrl } from '../../context';
import useListings from '../../hooks/useListings';
import { Avatar, Button, Card } from '../../components/ui';
import { apiGetMyFriends, apiSendFriendRequest, apiRemoveFriend } from '../../api';

import ProfileListings from './ProfileListings';
import ProfileFriends from './ProfileFriends';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';
import EditProfileModal from './EditProfileModal';

export default function Profile() {
  const { t } = useTranslation();
  const { user, loading, logout, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);
  const [friends, setFriends] = useState([]);
  const [loadingFriends, setLoadingFriends] = useState(true);

  const [allListings, , { addListing, deleteListing }] = useListings();

  useEffect(() => {
    apiGetMyFriends()
      .then((res) => {
        const list = res.data?.data?.friends || res.data?.data || [];
        setFriends(list.map((f) => ({ ...f, isFriend: true, isFollowing: true })));
      })
      .catch(() => {})
      .finally(() => setLoadingFriends(false));
  }, []);

  if (loading) return null;
  if (!user) return <Navigate to="/signin" replace />;

  const myListings = allListings.filter(
    (item) => String(item.seller?.id || item.sellerId) === String(user.id)
  );

  const handleToggleFriend = async (friendId) => {
    const friend = friends.find((f) => f.id === friendId);
    if (!friend) return;
    const nextState = !friend.isFriend;

    setFriends((prev) =>
      prev.map((f) => (f.id === friendId ? { ...f, isFriend: nextState, isFollowing: nextState } : f))
    );

    try {
      nextState ? await apiSendFriendRequest(friendId) : await apiRemoveFriend(friendId);
    } catch {
      setFriends((prev) =>
        prev.map((f) =>
          f.id === friendId
            ? { ...f, isFriend: friend.isFriend, isFollowing: friend.isFollowing }
            : f
        )
      );
    }
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    readImageAsDataUrl(file, {
      onLoaded: (avatarUrl) => updateProfile({ avatarUrl }),
      onError: (err) =>
        alert(err === 'invalid_type' ? t('profile.uploadTypeError') : t('profile.uploadSizeError')),
    });
    e.target.value = '';
  };

  const handleSaveProduct = async (p) => {
    if (p instanceof FormData) return await addListing(p);

    const formData = new FormData();
    formData.append('title', p.title || '');
    formData.append('price', String(p.price || 0));
    formData.append('categoryId', String(p.categoryId || p.category || 1));
    formData.append('location', String(p.location || user.campus || 'RABAT').toUpperCase());
    if (p.description) formData.append('description', p.description);

    p.images?.forEach((img) => {
      const file = img?.file || img;
      if (file instanceof Blob) formData.append('images', file);
    });

    return await addListing(formData);
  };

  const handleDeleteListing = async (itemOrId) => {
    const id = itemOrId?.id || itemOrId;
    if (!id) return;
    const res = await deleteListing(id);
    if (!res.success) alert(t(res.i18nKey || 'errors.generic'));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        <Card className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="shrink-0">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
            <Avatar
              size="2xl"
              src={user.avatarUrl}
              alt={user.username || 'User'}
              editable
              onEdit={() => fileInputRef.current?.click()}
              editLabel={t('profile.changeAvatar')}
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
            </div>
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
              onToggleFriend={handleToggleFriend}
              onToggleFollow={handleToggleFriend}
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