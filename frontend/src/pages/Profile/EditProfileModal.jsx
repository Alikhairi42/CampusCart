import React from 'react';
import { useTranslation } from 'react-i18next';
import { Modal, FormField, Textarea, Select, Button, FormError } from '../../components/ui';
import useEditProfileForm from './useEditProfileForm';
import ProfileAvatarPicker from './ProfileAvatarPicker';

/**
 * Modal for editing the authenticated user's profile fields and avatar.
 */
export default function EditProfileModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const {
    fileInputRef,
    profileForm,
    setProfileForm,
    campusOptions,
    isSubmitting,
    error,
    handlePhotoUpload,
    handleRemovePhoto,
    handleSubmit,
  } = useEditProfileForm({ isOpen, onClose });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('profile.editProfile')}
      subtitle={t('profile.editProfileDesc')}
      className="max-h-[90vh] overflow-y-auto"
    >
      <ProfileAvatarPicker
        avatarUrl={profileForm.avatarUrl}
        fileInputRef={fileInputRef}
        onUpload={handlePhotoUpload}
        onRemove={handleRemovePhoto}
      />

      <form className="space-y-3.5" onSubmit={handleSubmit}>
        <div className="flex gap-3">
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.firstName')}
              value={profileForm.firstName}
              onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
              required
            />
          </div>
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.lastName')}
              value={profileForm.lastName}
              onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
              required
            />
          </div>
        </div>

        <Textarea
          rows={3}
          label={t('profile.bio')}
          placeholder={t('profile.bioPlaceholder')}
          value={profileForm.bio}
          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
        />

        <Select
          size="sm"
          label={t('profile.campus')}
          value={profileForm.campus}
          onChange={(e) => setProfileForm({ ...profileForm, campus: e.target.value })}
          options={campusOptions}
        />

        <FormField
          size="sm"
          type="tel"
          label={t('profile.phone')}
          placeholder={t('profile.phonePlaceholder')}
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
          {isSubmitting ? t('common.saving') : t('common.save')}
        </Button>
      </form>
    </Modal>
  );
}
