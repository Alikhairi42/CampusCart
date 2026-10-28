import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Mail, MapPin, Phone, Settings, LogOut } from 'lucide-react';
import { Header } from '../../components';
import { useAuth } from '../../context';
import useListings, { saveListings } from '../../hooks/useListings';

import ProfileListings from './ProfileListings';
import SettingsModal from './SettingsModal';
import AddProductModal from './AddProductModal';

export default function Profile() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAddProductOpen, setIsAddProductOpen] = useState(false);

  // Load campus listings via shared hook
  const [allListings, setAllListings] = useListings();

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

  const handleSaveProduct = (p) => {
    const priceNum = Number.parseFloat(p.price || 0);
    const created = {
      id: 'LST-' + Date.now(),
      title: p.title,
      price: `$${priceNum.toFixed(2)}`,
      type: p.type === 'SERVICE' ? 'SERVICE' : 'ITEM',
      description: p.description || '',
      views: 0,
      likes: 0,
      status: 'Active',
      image: p.images?.[0] || p.image || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop',
      images: (p.images && p.images.length > 0) ? p.images : ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop'],
      seller: {
        id: user?.id || null,
        name: user?.name || user?.username || 'You',
        username: user?.username || 'user',
        email: user?.email || '',
        avatar: user?.avatar || null,
        location: user?.location || 'Campus Central',
      },
      createdAt: new Date().toISOString(),
    };

    setAllListings((prev) => {
      const next = [created, ...prev];
      saveListings(next);
      return next;
    });

    setIsAddProductOpen(false);
  };

  const handleDeleteListing = (idOrItem) => {
    const targetId = typeof idOrItem === 'object' ? idOrItem?.id : idOrItem;
    setAllListings((prev) => {
      const next = prev.filter((item) => item.id !== targetId);
      saveListings(next);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* User Profile Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-xs border border-slate-200 flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
          <div className="shrink-0 select-none">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-4 border-slate-100 overflow-hidden bg-indigo-50 flex items-center justify-center shadow-xs">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user?.name || 'User'}
                  className="w-full h-full object-cover pointer-events-none select-none"
                />
              ) : (
                <User size={48} className="text-indigo-300 pointer-events-none select-none" />
              )}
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
