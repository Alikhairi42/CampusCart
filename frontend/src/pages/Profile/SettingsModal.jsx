import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { useAuth } from '../../context';
import { exportGdprData } from '../../api';
import { Modal, Button, FormError } from '../../components/ui';

export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { deleteAccount } = useAuth();

  const [msg, setMsg] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDeleteAccount = async () => {
    const password = window.prompt(
      t('profile.confirmPasswordToDelete')
    );
    if (!password || !password.trim()) return;

    setIsDeleting(true);
    setMsg(null);

    try {
      const res = await deleteAccount(password.trim());
      if (res.success) {
        setMsg({
          type: 'success',
          text: t('profile.deletionEmailSent')
        });
      } else {
        // Dynamic error mapped via backend error.code
        setMsg({ type: 'error', text: t(res.i18nKey || 'errors.deleteAccountFailed') });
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
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'campuscart_data.json';
        a.click();

        setMsg({ type: 'success', text: t('profile.exportSuccess') });
      } else {
        setMsg({ type: 'error', text: t('errors.exportFailed') });
      }
    } catch {
      setMsg({ type: 'error', text: t('errors.exportFailed') });
    } finally {
      setIsDownloading(false);
    }
  };

  const handleClose = () => {
    setMsg(null);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('profile.accountSettings')}
    >
      <div className="space-y-4">
        {msg?.type === 'success' ? (
          <p className="text-xs font-medium text-green-600 text-center">{msg.text}</p>
        ) : (
          <FormError message={msg?.text} align="center" />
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
            onClick={handleDeleteAccount}
          >
            {isDeleting ? t('common.deleting') : t('profile.deleteAccount')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
