import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function SettingsModal({ isOpen, onClose, logout }) {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  if (!isOpen) return null;

  const handleUpdatePassword = () => {
    setPasswordError('');
    setPasswordSuccess('');
    if (!currentPassword || !newPassword) {
      setPasswordError(t('profile.fillBothPasswords'));
      return;
    }
    setPasswordSuccess(t('profile.passwordUpdated'));
    setCurrentPassword('');
    setNewPassword('');
    setTimeout(() => {
      setPasswordSuccess('');
      onClose();
    }, 2000);
  };

  const handleDeleteAccount = () => {
    const confirmDelete = window.confirm(t('profile.confirmDelete'));
    if (confirmDelete && logout) {
      logout();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h2 className="text-2xl font-black text-slate-900 mb-6">{t('profile.accountSettings')}</h2>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t('profile.currentPassword')}</label>
            <input 
              type="password" 
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400" 
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t('profile.newPassword')}</label>
            <input 
              type="password" 
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••" 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400" 
            />
          </div>
          
          {passwordError && <p className="text-red-500 text-xs font-bold animate-pulse">{passwordError}</p>}
          {passwordSuccess && <p className="text-emerald-500 text-xs font-bold animate-pulse">{passwordSuccess}</p>}

          <button 
            onClick={handleUpdatePassword}
            className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-indigo-600 transition-colors"
          >
            {t('profile.updatePassword')}
          </button>
        </div>
        
        <div className="mt-8 pt-6 border-t border-slate-100">
          <h3 className="text-red-500 font-bold mb-2">{t('profile.dangerZone')}</h3>
          <p className="text-sm text-slate-500 mb-4">{t('profile.deleteWarning')}</p>
          <button 
            onClick={handleDeleteAccount}
            className="w-full bg-red-50 text-red-600 font-bold py-3 rounded-xl hover:bg-red-600 hover:text-white transition-colors border border-red-100"
          >
            {t('profile.deleteAccount')}
          </button>
        </div>
      </div>
    </div>
  );
}
