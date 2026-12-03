import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { apigenerate2FA } from '../../api';
import { isValidTwoFactorCode } from '../../utils/validation';

/**
 * Manages 2FA setup (QR code generation & verification) and disable flows.
 */
export default function useTwoFactorSettings({ isOpen, onMessage }) {
  const { t } = useTranslation();
  const { user, enable2FA, disable2FA } = useAuth();

  const [mode2fa, setMode2fa] = useState(null); // null | 'setup' | 'disable'
  const [qrData, setQrData] = useState(null);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy2fa, setBusy2fa] = useState(false);

  const reset2fa = useCallback(() => {
    setMode2fa(null);
    setQrData(null);
    setCode('');
    setPassword('');
  }, []);

  useEffect(() => {
    if (!isOpen) reset2fa();
  }, [isOpen, reset2fa]);

  const handleStartSetup = async () => {
    onMessage(null);
    setBusy2fa(true);
    try {
      const res = await apigenerate2FA();
      if (res.ok && res.data?.data?.qrcode) {
        setQrData(res.data.data);
        setCode('');
        setMode2fa('setup');
      } else {
        onMessage({ type: 'error', text: res.data?.error?.message || t('errors.generic') });
      }
    } catch {
      onMessage({ type: 'error', text: t('errors.networkError') });
    } finally {
      setBusy2fa(false);
    }
  };

  const handleEnable = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!isValidTwoFactorCode(trimmed)) {
      onMessage({ type: 'error', text: t('auth.invalidTwoFactorCode') });
      return;
    }

    onMessage(null);
    setBusy2fa(true);
    try {
      const res = await enable2FA(trimmed);
      if (res.success) {
        reset2fa();
        onMessage({ type: 'success', text: t('profile.twoFactorEnabledSuccess') });
      } else {
        onMessage({ type: 'error', text: res.message || t('auth.invalidTwoFactorCode') });
      }
    } finally {
      setBusy2fa(false);
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (password.length < 8) {
      onMessage({ type: 'error', text: t('profile.passwordMinLength') });
      return;
    }
    if (!isValidTwoFactorCode(trimmed)) {
      onMessage({ type: 'error', text: t('auth.invalidTwoFactorCode') });
      return;
    }

    onMessage(null);
    setBusy2fa(true);
    try {
      const res = await disable2FA({ password, code: trimmed });
      if (res.success) {
        reset2fa();
        onMessage({ type: 'success', text: t('profile.twoFactorDisabledSuccess') });
      } else {
        onMessage({ type: 'error', text: res.message || t('errors.generic') });
      }
    } finally {
      setBusy2fa(false);
    }
  };

  return {
    is2faEnabled: user?.twoFactorEnabled,
    mode2fa,
    setMode2fa,
    qrData,
    code,
    setCode,
    password,
    setPassword,
    busy2fa,
    reset2fa,
    handleStartSetup,
    handleEnable,
    handleDisable,
  };
}
