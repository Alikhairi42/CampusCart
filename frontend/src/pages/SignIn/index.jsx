import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { AuthCardLayout, FormField, Button, FormError } from '../../components/ui';
import TwoFactorChallengeForm from './TwoFactorChallengeForm';

/**
 * Sign-in page supporting email/password login and optional 2FA challenge step.
 */
export default function SignIn() {
  const { t } = useTranslation();
  const { user, pending2fa, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
        return;
      }
      if (res?.success) {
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

  const footerContent = (
    <p className="text-sm text-slate-500">
      {t('auth.dontHaveAccount')}{' '}
      <Link to="/signup" className="text-indigo-600 font-semibold hover:underline">
        {t('auth.signUp')}
      </Link>
    </p>
  );

  if (pending2fa) {
    return <TwoFactorChallengeForm footer={footerContent} />;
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
