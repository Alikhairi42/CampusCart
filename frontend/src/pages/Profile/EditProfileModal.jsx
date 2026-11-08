import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth, readImageAsDataUrl } from '../../context';
import { Modal, Avatar, FormField, Textarea, Button, FormError } from '../../components/ui';

export default function EditProfileModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    bio: '',
    phone: '',
    campus: '',
    avatarUrl: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill input fields with current user's data
  useEffect(() => {
    if (isOpen && user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        phone: user.phone || '',
        campus: user.campus || '',
        avatarUrl: user.avatarUrl || '',
      });
      setError('');
    }
  }, [isOpen, user]);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    readImageAsDataUrl(file, {
      onLoaded: (dataUrl) => setProfileForm((prev) => ({ ...prev, avatarUrl: dataUrl })),
      onError: (err) => {
        alert(
          err === 'invalid_type'
            ? t('profile.uploadTypeError', 'Only image files are allowed.')
            : t('profile.uploadSizeError', 'Image size must be under 5MB.')
        );
      },
    });
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await updateProfile({
        firstName: profileForm.firstName,
        lastName: profileForm.lastName,
        bio: profileForm.bio,
        phone: profileForm.phone,
        campus: profileForm.campus,
        avatarUrl: profileForm.avatarUrl || '',
      });

      if (res?.success === false) {
        setError(t(res.i18nKey || 'errors.updateProfileFailed'));
      } else {
        onClose();
      }
    } catch {
      setError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('profile.editProfile', 'Edit Profile')}
      subtitle={t('profile.editProfileDesc', 'Update your personal details and avatar')}
      className="max-h-[90vh] overflow-y-auto"
    >
      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAvatarUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Avatar with click-to-edit */}
      <div className="flex justify-center mb-6">
        <Avatar
          size="xl"
          src={profileForm.avatarUrl}
          alt="Your avatar"
          editable
          onEdit={() => fileInputRef.current?.click()}
          editLabel={t('profile.changeAvatar', 'Change Photo')}
        />
      </div>

      <form className="space-y-3.5" onSubmit={handleSubmit}>
        {/* First & Last Name side by side */}
        <div className="flex gap-3">
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.firstName', 'First Name')}
              placeholder="John"
              value={profileForm.firstName}
              onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
              required
            />
          </div>
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.lastName', 'Last Name')}
              placeholder="Doe"
              value={profileForm.lastName}
              onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
              required
            />
          </div>
        </div>

        {/* Bio */}
        <Textarea
          rows={3}
          label={t('profile.bio', 'Bio')}
          placeholder={t('profile.bioPlaceholder', 'Tell others a bit about yourself...')}
          value={profileForm.bio}
          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
        />

        {/* Campus */}
        <FormField
          size="sm"
          label={t('profile.campus', 'Campus')}
          placeholder={t('profile.locationPlaceholder', 'Campus / City')}
          value={profileForm.campus}
          onChange={(e) => setProfileForm({ ...profileForm, campus: e.target.value })}
        />

        {/* Phone */}
        <FormField
          size="sm"
          type="tel"
          label={t('profile.phone', 'Phone')}
          placeholder={t('profile.phonePlaceholder', 'Phone')}
          value={profileForm.phone}
          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
        />

        <FormError message={error} align="center" />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          className="mt-2"
        >
          {isSubmitting ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
        </Button>
      </form>
    </Modal>
  );
}
