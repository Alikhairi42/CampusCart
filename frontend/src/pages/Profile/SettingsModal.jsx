import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { useAuth } from '../../context';
import { exportGdprData } from '../../api';
import { Modal, FormField, Button, FormError } from '../../components/ui';

export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { deleteAccount, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(null);

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      setMsg({ type: 'error', text: t('profile.fillBothPasswords', 'Please fill both password fields.') });
      return;
    }

    if (newPassword.length < 8) {
      setMsg({ type: 'error', text: t('profile.passwordMinLength', 'New password must be at least 8 characters long.') });
      return;
    }

    setIsUpdating(true);
    setMsg(null);

    const res = await updatePassword({ currentPassword, newPassword });
    setIsUpdating(false);

    if (res.success) {
      setMsg({ type: 'success', text: t('profile.passwordUpdated', 'Password updated successfully!') });
      setCurrentPassword('');
      setNewPassword('');
      setTimeout(() => {
        setMsg(null);
        onClose();
      }, 1500);
    } else {
      // Dynamic error mapped via backend error.code
      setMsg({ type: 'error', text: t(res.i18nKey || 'errors.updatePasswordFailed') });
    }
  };

  const handleDeleteAccount = async () => {
    let passwordToDelete = currentPassword.trim();
    if (!passwordToDelete) {
      passwordToDelete = window.prompt(
        t('profile.confirmPasswordToDelete', 'Please enter your password to confirm account deletion:')
      );
      if (!passwordToDelete) return;
    }

    const confirmed = window.confirm(
      t('profile.confirmDelete', 'Are you sure you want to delete your account? This action cannot be undone.')
    );
    if (!confirmed) return;

    setIsDeleting(true);
    setMsg(null);

    const res = await deleteAccount(passwordToDelete);
    if (res.success) {
      if (res.data?.pendingConfirmation) {
        setMsg({
          type: 'success',
          text: t('profile.deletionEmailSent', 'A confirmation link has been sent to your email. Please click it to complete account deletion.')
        });
        setIsDeleting(false);
      } else {
        onClose();
        navigate('/signin');
      }
    } else {
      // Dynamic error mapped via backend error.code
      setMsg({ type: 'error', text: t(res.i18nKey || 'errors.deleteAccountFailed') });
      setIsDeleting(false);
    }
  };

  const handleDownloadData = async () => {
    setMsg(null);
    setDownloadProgress(0);

    const [res] = await Promise.all([
      exportGdprData(),
      (async () => {
        await new Promise((r) => setTimeout(r, 150));
        for (let i = 1; i <= 5; i++) {
          setDownloadProgress(i);
          await new Promise((r) => setTimeout(r, 220));
        }
      })(),
    ]);

    setDownloadProgress(null);

    if (res?.ok && res?.data) {
      const data = res.data.data ?? res.data;
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = Object.assign(document.createElement('a'), {
        href: URL.createObjectURL(blob),
        download: `campuscart_data_${new Date().toISOString().slice(0, 10)}.json`,
      });
      a.click();
      URL.revokeObjectURL(a.href);
      setMsg({ type: 'success', text: t('profile.exportSuccess', 'Data downloaded successfully as JSON!') });
    } else {
      setMsg({ type: 'error', text: t('errors.exportFailed', 'Failed to export data. Please try again.') });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('profile.accountSettings', 'Settings')}
    >
      {/* Change Password Form */}
      <form onSubmit={handleUpdatePassword} className="space-y-3.5">
        <FormField
          size="sm"
          type="password"
          label={t('profile.currentPassword', 'Current Password')}
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="••••••••"
          showPasswordToggle
        />

        <FormField
          size="sm"
          type="password"
          label={t('profile.newPassword', 'New Password')}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="••••••••"
          showPasswordToggle
        />

        {msg?.type === 'success' ? (
          <p className="text-xs font-medium text-green-600 text-center">{msg.text}</p>
        ) : (
          <FormError message={msg?.text} align="center" />
        )}

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          isLoading={isUpdating}
        >
          {isUpdating ? t('profile.updating', 'Updating...') : t('profile.updatePassword', 'Update Password')}
        </Button>
      </form>

      {/* Download Data & Delete Account */}
      <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          fullWidth
          disabled={downloadProgress !== null}
          icon={downloadProgress === null ? <Download size={15} /> : null}
          onClick={handleDownloadData}
        >
          {downloadProgress !== null ? (
            <div className="flex items-center justify-center gap-2 py-0.5">
              {[1, 2, 3, 4, 5].map((dot) => (
                <span
                  key={dot}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-200 ${
                    dot <= downloadProgress ? 'bg-emerald-500 scale-110' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
          ) : (
            t('profile.downloadData', 'Download My Data (JSON)')
          )}
        </Button>

        <Button
          type="button"
          variant="danger"
          size="sm"
          fullWidth
          isLoading={isDeleting}
          onClick={handleDeleteAccount}
        >
          {isDeleting ? t('common.deleting', 'Deleting Account...') : t('profile.deleteAccount', 'Delete Account')}
        </Button>
      </div>
    </Modal>
  );
}
