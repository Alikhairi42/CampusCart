import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, Button, FormError, FormField } from '../../../components/ui';

// Confirms account deletion with the user's current password.
export default function DeleteAccountModal({ onClose, onConfirmDelete, onSuccess }) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const handleClose = () => {
    if (isDeleting) return;
    setPassword('');
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!password) {
      setError(t('profile.confirmPasswordToDelete'));
      return;
    }

    setIsDeleting(true);
    setError('');
    try {
      const res = await onConfirmDelete(password);
      if (res.success) {
        setPassword('');
        onSuccess();
      } else {
        setError(res.message || t('errors.deleteAccountFailed'));
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={handleClose} title={t('profile.deleteAccount')}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-neutral-600">{t('profile.confirmDelete')}</p>

        <FormField
          id="deleteAccountPassword"
          size="sm"
          type="password"
          autoComplete="current-password"
          label={t('profile.currentPassword')}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          showPasswordToggle
          required
        />

        <FormError message={error} align="center" />

        <div className="flex gap-2">
          <Button type="submit" variant="danger" size="sm" fullWidth isLoading={isDeleting}>
            {isDeleting ? t('common.deleting') : t('profile.deleteAccount')}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleClose} disabled={isDeleting}>
            {t('profile.cancel')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
