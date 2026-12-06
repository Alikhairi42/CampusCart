import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { SELECTABLE_CAMPUSES } from '../../../constants/campuses';
import { useAuth } from '../../../context';
import { validateImageFile } from '../../../utils/upload';
import { isValidPhone } from '../../../utils/validation';

// Manages profile form values, photo validation, and saving changes.
export default function useEditProfileForm({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    campus: '',
    avatarUrl: '',
  });
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        phone: user.phone || '',
        campus: (user.campus || '').toUpperCase(),
        avatarUrl: user.avatarUrl || '',
      });
      setAvatarFile(null);
      setRemoveAvatar(false);
      setError('');
    }
  }, [isOpen, user]);

  const campusOptions = [
    { value: '', label: t('campuses.selectCampus') },
    ...SELECTABLE_CAMPUSES.map((c) => ({
      value: c.id.toUpperCase(),
      label: t(c.nameKey),
    })),
  ];

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(t(validationError));
      e.target.value = '';
      return;
    }

    setError('');
    setAvatarFile(file);
    setRemoveAvatar(false);
    if (profileForm.avatarUrl?.startsWith('blob:')) {
      URL.revokeObjectURL(profileForm.avatarUrl);
    }
    const previewUrl = URL.createObjectURL(file);
    setProfileForm((prev) => ({ ...prev, avatarUrl: previewUrl }));
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setAvatarFile(null);
    setRemoveAvatar(true);
    setProfileForm((prev) => ({ ...prev, avatarUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedPhone = profileForm.phone.trim();
    if (trimmedPhone && !isValidPhone(trimmedPhone)) {
      setError(t('auth.phoneInvalid'));
      return;
    }

    setIsSubmitting(true);

    try {
      const fields = {
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        phone: trimmedPhone,
        campus: profileForm.campus ? profileForm.campus.trim().toUpperCase() : '',
      };

      let payload = fields;
      if (avatarFile || removeAvatar) {
        const formData = new FormData();
        Object.entries(fields).forEach(([key, value]) => {
          if (key === 'campus' && !value) return;
          formData.append(key, value);
        });
        if (avatarFile) {
          formData.append('avatar', avatarFile);
          formData.append('removeAvatar', 'false');
        } else {
          formData.append('removeAvatar', 'true');
          formData.append('avatarUrl', '');
        }
        payload = formData;
      }

      const res = await updateProfile(payload);
      if (res?.success === false) {
        setError(res?.message || t('errors.updateProfileFailed'));
      } else {
        onClose();
      }
    } catch {
      setError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    fileInputRef,
    profileForm,
    setProfileForm,
    campusOptions,
    isSubmitting,
    error,
    handlePhotoUpload,
    handleRemovePhoto,
    handleSubmit,
  };
}
