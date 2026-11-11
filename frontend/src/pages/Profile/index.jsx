import React, { useState, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, MapPin, Phone, Settings, LogOut, Pencil } from 'lucide-react';
import { Header } from '../../components';
import { useAuth, readImageAsDataUrl } from '../../context';
import useListings from '../../hooks/useListings';
import { Avatar, Button, Card } from '../../components/ui';

import ProfileListings from './ProfileListings';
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

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    readImageAsDataUrl(file, {
      onLoaded: (dataUrl) => updateProfile({ avatarUrl: dataUrl }),
      onError: (err) => {
        alert(
          err === 'invalid_type'
            ? t('profile.uploadTypeError', 'Only image files are allowed.')
            : t('profile.uploadSizeError', 'Image size must be under 5MB.')
        );
      },
    });
    e.target.value = '';
  };

  // Load campus listings via shared hook
  const [allListings, , { addListing, deleteListing }] = useListings();

  // Filter listings: show only listings posted by the current account
  const isMyListing = (item) => {
    if (!user || !item) return false;
    const seller = item.seller || {};
    if (user.id && seller.id) return String(user.id) === String(seller.id);
    if (user.email && seller.email) return user.email.toLowerCase() === seller.email.toLowerCase();
    return false;
  };

  const myListings = allListings.filter(isMyListing);

  // Wait until auth check finishes before redirecting
  if (loading) {
    return null;
  }

  // Unauthenticated view
  if (!user) {
    return <Navigate to="/signin" replace />;
  }

  const handleSaveProduct = async (p) => {
    if (typeof FormData !== 'undefined' && p instanceof FormData) {
      return await addListing(p);
    }

    const formData = new FormData();
    formData.append('title', p.title || '');
    formData.append('price', String(p.price || 0));
    formData.append('categoryId', String(p.categoryId || p.category || 1));
    const campusVal = String(p.campus || p.location || user?.campus || user?.location || 'RABAT').toUpperCase();
    formData.append('location', campusVal);
    formData.append('campus', campusVal);
    if (p.description) {
      formData.append('description', p.description);
    }
    if (Array.isArray(p.images)) {
      p.images.forEach((img) => {
        if (img instanceof File || img instanceof Blob) {
          formData.append('images', img);
        } else if (img?.file instanceof File || img?.file instanceof Blob) {
          formData.append('images', img.file);
        }
      });
    }

    return await addListing(formData);
  };

  const handleDeleteListing = async (idOrItem) => {
    const targetId = typeof idOrItem === 'object' ? idOrItem?.id : idOrItem;
    if (!targetId) return;

    const res = await deleteListing(targetId);
    if (!res.success) {
      alert(t(res.i18nKey || 'errors.generic'));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* User Profile Card */}
        <Card className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="shrink-0 select-none">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
            <Avatar
              size="2xl"
              src={user?.avatarUrl}
              alt={user?.username || 'User'}
              editable
              onEdit={() => fileInputRef.current?.click()}
              editLabel={t('profile.changeAvatar', 'Change Photo')}
            />
          </div>

          <div className="flex-grow text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {user?.firstName && user?.lastName
                ? `${user.firstName} ${user.lastName}`
                : user?.username || t('profile.defaultName')}
            </h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1.5">
                <Mail size={14} className="text-slate-400" /> {user?.email}
              </span>
              {(user?.campus || user?.location) && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-slate-400" /> {user.campus || user.location}
                </span>
              )}
              {user?.phone && (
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
              title={t('profile.editProfile', 'Edit Profile')}
            >
              {t('profile.editProfile', 'Edit Profile')}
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
              className="hover:bg-rose-50 hover:text-rose-600 text-rose-500 hover:border-rose-200"
              title={t('profile.logOut')}
            />
          </div>
        </Card>

        {/* User Listings Grid */}
        <ProfileListings
          listings={myListings}
          onNewListing={() => setIsAddProductOpen(true)}
          onDeleteListing={handleDeleteListing}
        />
      </main>

      {/* Edit Profile Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {/* Add Listing Modal */}
      <AddProductModal
        isOpen={isAddProductOpen}
        onClose={() => setIsAddProductOpen(false)}
        onAdd={handleSaveProduct}
      />
    </div>
  );
}
