import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { useAuth } from '../../context';
import { exportGdprData } from '../../api';
import { downloadJsonFile } from '../../utils/downloadJson';
import { Modal, Button, FormError } from '../../components/ui';
import TwoFactorSettingsSection from './TwoFactorSettingsSection';
import DeleteAccountModal from './DeleteAccountModal';

/**
 * Account settings modal managing 2FA configuration, GDPR export, and account deletion.
 */
export default function SettingsModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { deleteAccount } = useAuth();

  const [msg, setMsg] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const handleDownloadData = async () => {
    setMsg(null);
    setIsDownloading(true);
    try {
      const res = await exportGdprData();
      if (res?.ok && res?.data) {
        downloadJsonFile(res.data, 'campuscart_data.json');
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
    onClose();
  };

  if (isOpen && isDeleteConfirmOpen) {
    return (
      <DeleteAccountModal
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirmDelete={deleteAccount}
        onSuccess={() => {
          setIsDeleteConfirmOpen(false);
          setMsg({ type: 'success', text: t('profile.deletionEmailSent') });
        }}
      />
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

        <TwoFactorSettingsSection isOpen={isOpen} onMessage={setMsg} />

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
            onClick={() => {
              setMsg(null);
              setIsDeleteConfirmOpen(true);
            }}
          >
            {t('profile.deleteAccount')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
