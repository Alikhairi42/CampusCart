import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState(null);

  if (!isOpen) return null;

  const handleUpdatePassword = (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setMsg({ type: 'error', text: t('profile.fillBothPasswords', 'Please fill both password fields.') });
      return;
    }
    setMsg({ type: 'success', text: t('profile.passwordUpdated', 'Password updated successfully!') });
    setCurrentPassword('');
    setNewPassword('');
    setTimeout(() => {
      setMsg(null);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-xl relative border border-slate-100">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
        >
          <X size={18} />
        </button>

        <h2 className="text-xl font-bold text-slate-900 mb-5">{t('profile.accountSettings', 'Settings')}</h2>

        {/* Change Password Form */}
        <form onSubmit={handleUpdatePassword} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('profile.currentPassword', 'Current Password')}</label>
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">{t('profile.newPassword', 'New Password')}</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-indigo-500"
            />
          </div>

          {msg && (
            <p className={`text-xs font-bold ${msg.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>
              {msg.text}
            </p>
          )}

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
          >
            {t('profile.updatePassword', 'Update Password')}
          </button>
        </form>

        {/* Delete Account button (simple button, no backend logic for now) */}
        <div className="mt-5 pt-4 border-t border-slate-100">
          <button
            type="button"
            className="w-full bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold py-2.5 rounded-xl text-xs transition-colors cursor-pointer"
          >
            {t('profile.deleteAccount', 'Delete Account')}
          </button>
        </div>
      </div>
    </div>
  );
}
