import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { AuthCardLayout, FormField, Button, FormError, Checkbox } from '../../components/ui';
import useSignUpForm from './useSignUpForm';




export default function SignUp() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const {
    formData,
    gdprConsent,
    setGdprConsent,
    errorMessage,
    isSubmitting,
    updateField,
    handleSubmit,
  } = useSignUpForm();

  if (user) return <Navigate to="/profile" replace />;

  const footerContent = (
    <p className="text-sm text-neutral-500">
      {t('auth.alreadyHaveAccount')}{' '}
      <Link to="/signin" className="text-primary-600 font-bold hover:underline">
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
        <div className="flex gap-4">
          <div className="w-1/2">
            <FormField
              label={t('auth.firstName')}
              placeholder={t('auth.firstNamePlaceholder')}
              value={formData.firstName}
              onChange={updateField('firstName')}
              required
            />
          </div>
          <div className="w-1/2">
            <FormField
              label={t('auth.lastName')}
              placeholder={t('auth.lastNamePlaceholder')}
              value={formData.lastName}
              onChange={updateField('lastName')}
              required
            />
          </div>
        </div>

        <FormField
          label={t('auth.username')}
          placeholder={t('auth.usernamePlaceholder')}
          autoComplete="username"
          value={formData.username}
          onChange={updateField('username')}
          required
        />

        <FormField
          type="email"
          autoComplete="email"
          label={t('auth.emailAddress')}
          placeholder="name@example.com"
          value={formData.email}
          onChange={updateField('email')}
          required
        />

        <FormField
          type="tel"
          autoComplete="tel"
          label={t('auth.phone')}
          placeholder="0612345678"
          value={formData.phone}
          onChange={updateField('phone')}
          maxLength={15}
          required
        />

        <FormField
          type="password"
          autoComplete="new-password"
          label={t('auth.password')}
          placeholder="••••••••"
          value={formData.password}
          onChange={updateField('password')}
          helperText={t('auth.passwordRequirements')}
          showPasswordToggle
          required
        />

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
            className="text-primary-600 font-bold hover:underline"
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