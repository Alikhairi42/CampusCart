import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { useAuth } from '../../context';
import { apigenerate2FA, exportGdprData } from '../../api';
import { Modal, Button, FormError, FormField } from '../../components/ui';

export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, enable2FA, disable2FA, deleteAccount } = useAuth();

  const [msg, setMsg] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');

  const [mode2fa, setMode2fa] = useState(null); // null | 'setup' | 'disable'
  const [qrData, setQrData] = useState(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy2fa, setBusy2fa] = useState(false);

  const is2faEnabled = user?.twoFactorEnabled;

  const reset2fa = () => {
    setMode2fa(null);
    setQrData(null);
    setCode('');
    setPassword('');
  };

  const handleStartSetup = async () => {
    setMsg(null);
    setBusy2fa(true);
    try {
      const res = await apigenerate2FA();
      if (res.ok && res.data?.data?.qrcode) {
        setQrData(res.data.data);
        setCode('');
        setMode2fa('setup');
      } else {
        setMsg({ type: 'error', text: res.data?.error?.message || t('errors.generic') });
      }
    } catch {
      setMsg({ type: 'error', text: t('errors.networkError') });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleEnable = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setMsg({ type: 'error', text: t('auth.invalidTwoFactorCode') });
      return;
    }

    setMsg(null);
    setBusy2fa(true);
    try {
      const res = await enable2FA(trimmed);
      if (res.success) {
        reset2fa();
        setMsg({ type: 'success', text: t('profile.twoFactorEnabledSuccess') });
      } else {
        setMsg({ type: 'error', text: res.message || t('auth.invalidTwoFactorCode') });
      }
    } finally {
      setBusy2fa(false);
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (password.length < 8) {
      setMsg({ type: 'error', text: t('profile.passwordMinLength') });
      return;
    }
    if (!/^\d{6}$/.test(trimmed)) {
      setMsg({ type: 'error', text: t('auth.invalidTwoFactorCode') });
      return;
    }

    setMsg(null);
    setBusy2fa(true);
    try {
      const res = await disable2FA({ password, code: trimmed });
      if (res.success) {
        reset2fa();
        setMsg({ type: 'success', text: t('profile.twoFactorDisabledSuccess') });
      } else {
        setMsg({ type: 'error', text: res.message || t('errors.generic') });
      }
    } finally {
      setBusy2fa(false);
    }
  };

  const openDeleteConfirm = () => {
    setDeletePassword('');
    setDeleteError('');
    setIsDeleteConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    if (isDeleting) return;
    setIsDeleteConfirmOpen(false);
    setDeletePassword('');
    setDeleteError('');
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      setDeleteError(t('profile.confirmPasswordToDelete'));
      return;
    }

    setIsDeleting(true);
    setDeleteError('');
    setMsg(null);

    try {
      const res = await deleteAccount(deletePassword);
      if (res.success) {
        setIsDeleteConfirmOpen(false);
        setDeletePassword('');
        setMsg({ type: 'success', text: t('profile.deletionEmailSent') });
      } else {
        setDeleteError(res.message || t('errors.deleteAccountFailed'));
      }
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDownloadData = async () => {
    setMsg(null);
    setIsDownloading(true);

    try {
      const res = await exportGdprData();
      if (res?.ok && res?.data) {
        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
        const objectUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        try {
          a.href = objectUrl;
          a.download = 'campuscart_data.json';
          document.body.appendChild(a);
          a.click();
        } finally {
          a.remove();
          URL.revokeObjectURL(objectUrl);
        }

        setMsg({ type: 'success', text: t('profile.exportSuccess') });
      } else {
        setMsg({ type: 'error', text: res?.data?.error?.message || t('errors.exportFailed') });
      }
    } catch {
      setMsg({ type: 'error', text: t('errors.exportFailed') });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleClose = () => {
    setMsg(null);
    setIsDeleteConfirmOpen(false);
    setDeletePassword('');
    setDeleteError('');
    reset2fa();
    onClose();
  };

  if (isOpen && isDeleteConfirmOpen) {
    return (
      <Modal
        isOpen={true}
        onClose={closeDeleteConfirm}
        title={t('profile.deleteAccount')}
      >
        <form onSubmit={handleDeleteAccount} className="space-y-4">
          <p className="text-sm text-slate-600">{t('profile.confirmDelete')}</p>

          <FormField
            id="deleteAccountPassword"
            size="sm"
            type="password"
            label={t('profile.currentPassword')}
            placeholder="••••••••"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            showPasswordToggle
            required
          />

          <FormError message={deleteError} align="center" />

          <div className="flex gap-2">
            <Button
              type="submit"
              variant="danger"
              size="sm"
              fullWidth
              isLoading={isDeleting}
            >
              {isDeleting ? t('common.deleting') : t('profile.deleteAccount')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={closeDeleteConfirm}
              disabled={isDeleting}
            >
              {t('profile.cancel')}
            </Button>
          </div>
        </form>
      </Modal>
    );
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('profile.accountSettings')}
      className="max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-4">
        {msg?.type === 'success' ? (
          <p className="text-xs font-medium text-green-600 text-center">{msg.text}</p>
        ) : (
          <FormError message={msg?.text} align="center" />
        )}

        {mode2fa === 'setup' && qrData ? (
          <form onSubmit={handleEnable} className="space-y-3 border border-slate-200 rounded-xl p-3">
            <img
              src={qrData.qrcode}
              alt={t('profile.twoFactorQrAlt')}
              className="mx-auto w-36 h-36 rounded-lg border border-slate-200 bg-white p-1"
            />
            {qrData.secret && (
              <p className="text-xs font-mono text-center text-slate-700 break-all">{qrData.secret}</p>
            )}
            <FormField
              id="twoFactorSetupCode"
              size="sm"
              inputMode="numeric"
              maxLength={6}
              label={t('profile.enterSixDigitCode')}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button type="submit" variant="primary" size="sm" fullWidth isLoading={busy2fa}>
                {t('profile.verifyAndEnable')}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={reset2fa} disabled={busy2fa}>
                {t('profile.cancel')}
              </Button>
            </div>
          </form>
        ) : mode2fa === 'disable' ? (
          <form onSubmit={handleDisable} className="space-y-3 border border-slate-200 rounded-xl p-3">
            <FormField
              id="disable2faPassword"
              size="sm"
              type="password"
              label={t('profile.currentPassword')}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              showPasswordToggle
              required
            />
            <FormField
              id="disable2faCode"
              size="sm"
              inputMode="numeric"
              maxLength={6}
              label={t('profile.enterSixDigitCode')}
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
            <div className="flex gap-2">
              <Button type="submit" variant="danger" size="sm" fullWidth isLoading={busy2fa}>
                {t('profile.disableTwoFactor')}
              </Button>
              <Button type="button" variant="outline" size="sm" onClick={reset2fa} disabled={busy2fa}>
                {t('profile.cancel')}
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-2.5">
            {is2faEnabled !== true && (
              <Button type="button" variant="primary" size="sm" fullWidth isLoading={busy2fa} onClick={handleStartSetup}>
                {t('profile.enableTwoFactor')}
              </Button>
            )}
            {is2faEnabled !== false && (
              <Button type="button" variant="outline" size="sm" fullWidth onClick={() => { setMsg(null); setMode2fa('disable'); }}>
                {t('profile.disableTwoFactor')}
              </Button>
            )}
          </div>
        )}

        {/* Download Data & Delete Account */}
        <div className="space-y-2.5">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            fullWidth
            isLoading={isDownloading}
            icon={<Download size={15} />}
            onClick={handleDownloadData}
          >
            {isDownloading ? t('profile.downloading') : t('profile.downloadData')}
          </Button>

          <Button
            type="button"
            variant="danger"
            size="sm"
            fullWidth
            isLoading={isDeleting}
            onClick={openDeleteConfirm}
          >
            {isDeleting ? t('common.deleting') : t('profile.deleteAccount')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}