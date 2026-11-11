import React, { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { AuthCardLayout, FormField, Button, FormError, Checkbox } from '../../components/ui';

export default function SignUp() {
  const { t } = useTranslation();
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
  });
  const [gdprConsent, setGdprConsent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) return <Navigate to="/profile" replace />;

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side password validation matching backend Zod schema
    const password = formData.password || '';
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage(
        t(
          'auth.passwordRequirements',
          'Password must be at least 8 characters and contain an uppercase letter and a number.'
        )
      );
      return;
    }

    if (!gdprConsent) {
      setErrorMessage(
        t('auth.gdprConsentRequired', 'You must agree to the privacy policy to continue.')
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const defaultAvatar = typeof window !== 'undefined'
        ? `${window.location.origin}/default-avatar.svg`
        : 'https://campuscart.local/default-avatar.svg';

      const res = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        gdprConsent: true,
        avatarUrl: defaultAvatar,
      });

      if (res?.success) {
        navigate('/profile');
      } else {
        const displayErr = res?.message || t(res?.i18nKey || 'errors.registrationFailed');
        setErrorMessage(displayErr);
      }
    } catch {
      setErrorMessage(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerContent = (
    <p className="text-sm text-slate-500">
      {t('auth.alreadyHaveAccount')}{' '}
      <Link to="/signin" className="text-indigo-600 font-semibold hover:underline">
        {t('auth.signIn')}
      </Link>
    </p>
  );

  return (
    <AuthCardLayout
      title={t('auth.createAccount')}
      subtitle={t('auth.signUpToGetStarted')}
      footer={footerContent}
    >
      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* First & Last Name side by side */}
        <div className="flex gap-4">
          <div className="w-1/2">
            <FormField
              label={t('auth.firstName')}
              placeholder="John"
              value={formData.firstName}
              onChange={updateField('firstName')}
              required
            />
          </div>
          <div className="w-1/2">
            <FormField
              label={t('auth.lastName')}
              placeholder="Doe"
              value={formData.lastName}
              onChange={updateField('lastName')}
              required
            />
          </div>
        </div>

        <FormField
          label={t('auth.username', 'Username')}
          placeholder="johndoe123"
          value={formData.username}
          onChange={updateField('username')}
          required
        />

        <FormField
          type="email"
          label={t('auth.emailAddress')}
          placeholder="name@example.com"
          value={formData.email}
          onChange={updateField('email')}
          required
        />

        <FormField
          type="password"
          label={t('auth.password')}
          placeholder="••••••••"
          value={formData.password}
          onChange={updateField('password')}
          helperText={t(
            'auth.passwordRequirements',
            'Must be at least 8 characters with 1 uppercase letter and 1 number.'
          )}
          showPasswordToggle
          required
        />

        {/* GDPR & Privacy Policy Checkbox */}
        <Checkbox
          id="gdprConsentCheckbox"
          checked={gdprConsent}
          onChange={(e) => setGdprConsent(e.target.checked)}
          required
          className="pt-1"
        >
          {t('auth.agreeToPolicies', 'I agree to the')}{' '}
          <Link
            to="/privacypolicy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 font-semibold hover:underline"
          >
            {t('auth.privacyPolicy', 'Privacy Policy')}
          </Link>
        </Checkbox>

        <FormError message={errorMessage} align="center" />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          className="mt-2"
        >
          {t('auth.createAccount')}
        </Button>
      </form>
    </AuthCardLayout>
  );
}
