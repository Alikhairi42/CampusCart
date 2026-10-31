import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Camera, User } from 'lucide-react';
import { useAuth, isDefaultAvatar, readImageAsDataUrl } from '../../context';

export default function EditProfileModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    avatar: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill input fields with current user's data from Sign Up
  useEffect(() => {
    if (isOpen && user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        username: user.username || '',
        email: user.email || '',
        avatar: user.avatarUrl || user.avatar || '',
      });
      setError('');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    readImageAsDataUrl(file, {
      onLoaded: (dataUrl) => setProfileForm((prev) => ({ ...prev, avatar: dataUrl })),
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        username: profileForm.username,
        avatarUrl: profileForm.avatar,
        avatar: profileForm.avatar,
      });
      if (res?.success === false) {
        setError(res.error || 'Failed to update profile');
      } else {
        onClose();
      }
    } catch (err) {
      setError(err?.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8 relative my-8">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        {/* Avatar preview & Change Button */}
        <div className="text-center mb-6">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleAvatarUpload}
            accept="image/*"
            className="hidden"
          />
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-slate-100 shadow-md mx-auto mb-2 bg-slate-100 flex items-center justify-center">
            {profileForm.avatar && !isDefaultAvatar(profileForm.avatar) ? (
              <img src={profileForm.avatar} alt="Your avatar" className="w-full h-full object-cover" />
            ) : (
              <User size={50} className="text-slate-400" />
            )}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl text-xs font-bold transition-colors cursor-pointer mb-2"
          >
            <Camera size={14} />
            <span>{t('profile.changeAvatar', 'Change Profile Photo')}</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            {t('profile.editProfile', 'Edit Profile')}
          </h1>
          <p className="text-sm text-gray-500">
            {t('profile.editProfileDesc', 'Update your personal details and avatar')}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* First & Last Name */}
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.firstName', 'First Name')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="John"
                value={profileForm.firstName}
                onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
              />
            </div>
            <div className="w-1/2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.lastName', 'Last Name')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Doe"
                value={profileForm.lastName}
                onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Username Input */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {t('auth.username', 'Username')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="johndoe123"
              value={profileForm.username}
              onChange={(e) => setProfileForm({ ...profileForm, username: e.target.value })}
              required
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all text-sm"
            />
          </div>

          {/* Email (Read only) */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              {t('auth.emailAddress', 'Email Address')}
            </label>
            <input
              type="email"
              value={profileForm.email}
              disabled
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 outline-none text-sm cursor-not-allowed"
            />
          </div>

          {error && <p className="text-red-500 text-xs text-center">{error}</p>}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all shadow-lg hover:shadow-indigo-200 text-sm mt-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
          </button>
        </form>
      </div>
    </div>
  );
}
