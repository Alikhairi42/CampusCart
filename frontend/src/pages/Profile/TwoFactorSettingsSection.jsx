import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, FormField } from '../../components/ui';
import useTwoFactorSettings from './useTwoFactorSettings';

/**
 * Two-factor authentication setup (QR + verification) and disable controls inside SettingsModal.
 */
export default function TwoFactorSettingsSection({ isOpen, onMessage }) {
  const { t } = useTranslation();
  const {
    is2faEnabled,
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
  } = useTwoFactorSettings({ isOpen, onMessage });

  if (mode2fa === 'setup' && qrData) {
    return (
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
    );
  }

  if (mode2fa === 'disable') {
    return (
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
    );
  }

  return (
    <div className="space-y-2.5">
      {is2faEnabled !== true && (
        <Button type="button" variant="primary" size="sm" fullWidth isLoading={busy2fa} onClick={handleStartSetup}>
          {t('profile.enableTwoFactor')}
        </Button>
      )}
      {is2faEnabled !== false && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          fullWidth
          onClick={() => {
            onMessage(null);
            setMode2fa('disable');
          }}
        >
          {t('profile.disableTwoFactor')}
        </Button>
      )}
    </div>
  );
}
