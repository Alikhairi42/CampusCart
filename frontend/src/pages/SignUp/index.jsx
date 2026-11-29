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
    phone: '',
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

    const email = formData.email?.trim() || '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrorMessage(t('auth.invalidEmail'));
      return;
    }

    const password = formData.password || '';
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage(t('auth.passwordRequirements'));
      return;
    }

    const phone = formData.phone?.trim() || '';
    if (!phone) {
      setErrorMessage(t('auth.phoneRequired'));
      return;
    }

    if (!gdprConsent) {
      setErrorMessage(t('auth.gdprConsentRequired'));
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        username: formData.username.trim(),
        email: formData.email.trim().toLowerCase(),
        phone,
        password: formData.password,
        gdprConsent: true,
        avatarUrl: '',
      });

      if (res?.success) {
        navigate('/profile');
      } else {
        setErrorMessage(res?.message || 'Registration failed. Please check your details.');
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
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
          label={t('auth.username')}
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
          type="tel"
          label={t('auth.phone')}
          placeholder="0612345678"
          value={formData.phone}
          onChange={updateField('phone')}
          required
        />

        <FormField
          type="password"
          label={t('auth.password')}
          placeholder="••••••••"
          value={formData.password}
          onChange={updateField('password')}
          helperText={t('auth.passwordRequirements')}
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
          {t('auth.agreeToPolicies')}{' '}
          <Link
            to="/privacypolicy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-indigo-600 font-semibold hover:underline"
          >
            {t('auth.privacyPolicy')}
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
