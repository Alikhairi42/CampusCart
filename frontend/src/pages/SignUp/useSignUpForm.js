import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { isValidEmail, isStrongPassword, isValidPhone } from '../../utils/validation';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  username: '',
  email: '',
  phone: '',
  password: '',
};


export default function useSignUpForm() {
  const { t } = useTranslation();
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState(INITIAL_FORM);
  const [gdprConsent, setGdprConsent] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!isValidEmail(formData.email)) {
      setErrorMessage(t('auth.invalidEmail'));
      return;
    }
    if (!isStrongPassword(formData.password)) {
      setErrorMessage(t('auth.passwordRequirements'));
      return;
    }
    const phone = formData.phone?.trim() || '';
    if (!phone) {
      setErrorMessage(t('auth.phoneRequired'));
      return;
    }
    if (!isValidPhone(phone)) {
      setErrorMessage(t('auth.phoneInvalid'));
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
        setErrorMessage(res?.message || t('errors.registrationFailed'));
      }
    } catch {
      setErrorMessage(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    gdprConsent,
    setGdprConsent,
    errorMessage,
    isSubmitting,
    updateField,
    handleSubmit,
  };
}
