import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { isValidTwoFactorCode } from '../../utils/validation';
import { AuthCardLayout, FormField, Button, FormError } from '../../components/ui';

/**
 * Two-factor authentication challenge form shown after password login when 2FA is enabled.
 */
export default function TwoFactorChallengeForm({ footer }) {
  const { t } = useTranslation();
  const { verify2faLogin, cancel2faChallenge } = useAuth();
  const navigate = useNavigate();

  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    setError('');
    const trimmed = code.trim();
    if (!isValidTwoFactorCode(trimmed)) {
      setError(t('auth.invalidTwoFactorCode'));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verify2faLogin(trimmed);
      if (res?.success) navigate('/profile');
      else setError(res?.message || t('auth.invalidTwoFactorCode'));
    } catch {
      setError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    cancel2faChallenge();
    setCode('');
    setError('');
  };

  return (
    <AuthCardLayout
      title={t('auth.twoFactorTitle')}
      subtitle={t('auth.twoFactorSubtitle')}
      footer={footer}
    >
      <form className="space-y-4" onSubmit={handleVerify2fa}>
        <FormField
          id="twoFactorCode"
          type="text"
          inputMode="numeric"
          maxLength={6}
          label={t('auth.twoFactorCode')}
          placeholder="123456"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />

        <FormError message={error} align="center" />

        <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting}>
          {t('auth.verifyCode')}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="md"
          fullWidth
          onClick={handleCancel}
          disabled={isSubmitting}
        >
          {t('auth.backToSignIn')}
        </Button>
      </form>
    </AuthCardLayout>
  );
}
