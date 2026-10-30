import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { X, Check } from 'lucide-react';
import { useAuth } from '../../context';
import { AVAILABLE_AVATARS } from '../SignUp';

export default function EditProfileModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVAILABLE_AVATARS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill input fields with current user's data from Sign Up
  useEffect(() => {
    if (isOpen && user) {
      setFirstName(user.firstName || (user.name ? user.name.split(' ')[0] : '') || '');
      setLastName(user.lastName || (user.name ? user.name.split(' ').slice(1).join(' ') : '') || '');
      setUsername(user.username || '');
      setEmail(user.email || '');
      setSelectedAvatar(user.avatarUrl || user.avatar || AVAILABLE_AVATARS[0]);
      setError('');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      await updateProfile({
        firstName,
        lastName,
        username,
        name: `${firstName} ${lastName}`.trim() || username,
        avatarUrl: selectedAvatar,
        avatar: selectedAvatar,
      });
      onClose();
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

        {/* Avatar preview & Header */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-100 shadow-md mx-auto mb-3">
            <img src={selectedAvatar} alt="Your avatar" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            {t('profile.editProfile', 'Edit Profile')}
          </h1>
          <p className="text-sm text-gray-500">
            {t('profile.editProfileDesc', 'Update your personal details and avatar')}
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Avatar Picker */}
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              {t('auth.chooseAvatar', 'Choose your avatar')}
            </label>
            <div className="grid grid-cols-5 gap-2">
              {AVAILABLE_AVATARS.map((url, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setSelectedAvatar(url)}
                  className={`relative w-full aspect-square rounded-xl overflow-hidden border-2 transition-all duration-150 cursor-pointer ${
                    selectedAvatar === url
                      ? 'border-indigo-500 shadow-md scale-105'
                      : 'border-slate-200 hover:border-indigo-300 hover:scale-105'
                  }`}
                >
                  <img src={url} alt={`Avatar ${i + 1}`} className="w-full h-full object-cover" />
                  {selectedAvatar === url && (
                    <span className="absolute inset-0 bg-indigo-600/20 flex items-center justify-center">
                      <span className="w-5 h-5 bg-indigo-600 rounded-full flex items-center justify-center shadow">
                        <Check size={11} className="text-white" />
                      </span>
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* First & Last Name */}
          <div className="flex gap-4">
            <div className="w-1/2">
              <label className="block text-xs font-medium text-gray-700 mb-1">
                {t('auth.firstName', 'First Name')} <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="John"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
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
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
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
              value={username}
              onChange={(e) => setUsername(e.target.value)}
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
              value={email}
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
