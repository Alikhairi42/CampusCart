import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { AuthCardLayout, FormField, Button, FormError } from '../../components/ui';

export default function SignIn() {
  const { t } = useTranslation();
  const { user, pending2fa, login, verify2faLogin, cancel2faChallenge } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/profile" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsSubmitting(true);

    try {
      const res = await login({ email, password });
      if (res?.requires2fa) {
        setCode('');
      } else if (res?.success) {
        navigate('/profile');
      } else {
        setLoginError(res?.message || t('errors.invalidCredentials'));
      }
    } catch {
      setLoginError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerify2fa = async (e) => {
    e.preventDefault();
    setLoginError('');
    const trimmed = code.trim();
    if (!/^\d{6}$/.test(trimmed)) {
      setLoginError(t('auth.invalidTwoFactorCode'));
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await verify2faLogin(trimmed);
      if (res?.success) navigate('/profile');
      else setLoginError(res?.message || t('auth.invalidTwoFactorCode'));
    } catch {
      setLoginError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <p className="text-sm text-slate-500">
      {t('auth.dontHaveAccount')}{' '}
      <Link to="/signup" className="text-indigo-600 font-semibold hover:underline">
        {t('auth.signUp')}
      </Link>
    </p>
  );

  if (pending2fa) {
    return (
      <AuthCardLayout
        title={t('auth.twoFactorTitle')}
        subtitle={t('auth.twoFactorSubtitle')}
        footer={footerContent}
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

          <FormError message={loginError} align="center" />

          <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting}>
            {t('auth.verifyCode')}
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="md"
            fullWidth
            onClick={() => {
              cancel2faChallenge();
              setCode('');
              setLoginError('');
            }}
            disabled={isSubmitting}
          >
            {t('auth.backToSignIn')}
          </Button>
        </form>
      </AuthCardLayout>
    );
  }

  return (
    <AuthCardLayout
      title={t('auth.welcomeBack')}
      subtitle={t('auth.enterDetails')}
      footer={footerContent}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        <FormField
          type="email"
          label={t('auth.emailAddress')}
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <FormField
          type="password"
          label={t('auth.password')}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          showPasswordToggle
          required
        />

        <FormError message={loginError} align="center" />

        <Button type="submit" variant="primary" size="lg" fullWidth isLoading={isSubmitting} className="mt-2">
          {t('auth.signIn')}
        </Button>
      </form>
    </AuthCardLayout>
  );
}