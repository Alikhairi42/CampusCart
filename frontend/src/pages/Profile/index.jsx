import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, MapPin, Phone, Settings, LogOut, Pencil, Camera } from 'lucide-react';
import { Header } from '../../components';
import { useAuth, isDefaultAvatar } from '../../context';
import useListings from '../../hooks/useListings';

import ProfileListings from './ProfileListings';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';
import EditProfileModal from './EditProfileModal';

export default function Profile() {
  const { t } = useTranslation();
  const { user, logout, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert(t('profile.uploadTypeError', 'Only image files are allowed.'));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t('profile.uploadSizeError', 'Image size must be under 5MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl === 'string') {
        updateProfile({ avatarUrl: dataUrl, avatar: dataUrl });
      }
    };
    reader.readAsDataURL(file);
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

  // Unauthenticated view: minimal Sign In button
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <Header />
        <div className="flex-grow flex items-center justify-center p-6">
          <Link
            to="/signin"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm transition-colors shadow-sm"
          >
            {t('profile.signInButton')}
          </Link>
        </div>
      </div>
    );
  }

  const handleSaveProduct = async (p) => {
    const priceNum = Number.parseFloat(p.price || 0);
    const payload = {
      title: p.title,
      price: priceNum,
      type: p.type === 'SERVICE' ? 'SERVICE' : 'ITEM',
      category: p.category,
      description: p.description || '',
      images: p.images && p.images.length > 0 ? p.images : [],
      location: user?.campus || user?.location || 'Campus Central',
    };

    const res = await addListing(payload);
    if (res.success) {
      setIsAddProductOpen(false);
    } else {
      alert(res.error || 'Failed to create listing');
    }
  };

  const handleDeleteListing = async (idOrItem) => {
    const targetId = typeof idOrItem === 'object' ? idOrItem?.id : idOrItem;
    if (!targetId) return;

    const res = await deleteListing(targetId);
    if (!res.success) {
      alert(res.error || 'Failed to delete listing');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* User Profile Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-xs border border-slate-200 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="shrink-0 select-none">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleAvatarUpload}
              accept="image/*"
              className="hidden"
            />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="group relative w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-slate-100 overflow-hidden bg-slate-100 flex items-center justify-center shadow-xs cursor-pointer"
              title={t('profile.changeAvatar', 'Change Profile Photo')}
            >
              {(user?.avatarUrl || user?.avatar) && !isDefaultAvatar(user.avatarUrl || user.avatar) ? (
                <img
                  src={user.avatarUrl || user.avatar}
                  alt={user?.name || 'User'}
                  className="w-full h-full object-cover pointer-events-none select-none transition-transform duration-200 group-hover:scale-105"
                />
              ) : (
                <User size={54} className="text-slate-400 pointer-events-none select-none" />
              )}
              {/* Hover overlay to change avatar */}
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col items-center justify-center text-white p-1">
                <Camera size={22} className="mb-0.5" />
                <span className="text-[10px] font-bold text-center leading-tight">
                  {t('profile.changeAvatar', 'Change Photo')}
                </span>
              </div>
            </div>
          </div>

          <div className="flex-grow text-center sm:text-left">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">
              {user?.name || user?.username || t('profile.defaultName')}
            </h1>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs text-slate-500 mt-2">
              <span className="flex items-center gap-1.5">
                <Mail size={14} className="text-slate-400" /> {user?.email}
              </span>
              {user?.location && (
                <span className="flex items-center gap-1.5">
                  <MapPin size={14} className="text-slate-400" /> {user.location}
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
            <button
              type="button"
              onClick={() => setIsEditProfileOpen(true)}
              className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl transition-colors shadow-xs cursor-pointer flex items-center gap-1.5 font-bold text-xs"
              title={t('profile.editProfile', 'Edit Profile')}
            >
              <Pencil size={15} />
              <span>{t('profile.editProfile', 'Edit Profile')}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-xl transition-colors shadow-xs cursor-pointer"
              title={t('profile.accountSettings')}
            >
              <Settings size={18} />
            </button>
            <button
              type="button"
              onClick={logout}
              className="p-2.5 bg-white border border-slate-200 hover:bg-rose-50 text-rose-500 rounded-xl transition-colors shadow-xs cursor-pointer"
              title={t('profile.logOut')}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>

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
