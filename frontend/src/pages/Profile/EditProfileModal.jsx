import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { CAMPUSES } from '../../constants/campuses';
import { useAuth } from '../../context';
import { Modal, Avatar, FormField, Textarea, Select, Button, FormError } from '../../components/ui';

export default function EditProfileModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const { user, updateProfile } = useAuth();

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

  useEffect(() => {
    if (isOpen && user) {
      setProfileForm({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        bio: user.bio || '',
        phone: user.phone || '',
        campus: (user.campus || '').toUpperCase(),
        avatarUrl: user.avatarUrl || '',
      });
      setError('');
    }
  }, [isOpen, user]);

  const campusOptions = [
    { value: '', label: t('campuses.selectCampus', 'Select campus') },
    ...CAMPUSES.filter((c) => c.id !== 'ALL').map((c) => ({
      value: c.id.toUpperCase(),
      label: t(c.nameKey, c.defaultName),
    })),
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const res = await updateProfile({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        bio: profileForm.bio.trim(),
        phone: profileForm.phone.trim(),
        campus: profileForm.campus ? profileForm.campus.trim().toUpperCase() : '',
        avatarUrl: profileForm.avatarUrl.trim(),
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
      subtitle={t('profile.editProfileDesc', 'Update your personal details and profile photo')}
      className="max-h-[90vh] overflow-y-auto"
    >
      {/* Avatar Preview */}
      <div className="flex flex-col items-center justify-center mb-5">
        <Avatar
          size="xl"
          src={profileForm.avatarUrl}
          alt="Profile photo"
        />

        {profileForm.avatarUrl && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={() => setProfileForm((prev) => ({ ...prev, avatarUrl: '' }))}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 mt-2.5"
          >
            {t('profile.removePhoto', 'Remove photo')}
          </Button>
        )}
      </div>

      <form className="space-y-3.5" onSubmit={handleSubmit}>
        {/* Photo URL */}
        <FormField
          size="sm"
          type="url"
          label={t('profile.photoUrl', 'Profile Photo URL')}
          placeholder="https://images.unsplash.com/photo-..."
          value={profileForm.avatarUrl}
          onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })}
        />

        {/* First & Last Name side by side */}
        <div className="flex gap-3">
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.firstName', 'First Name')}
              value={profileForm.firstName}
              onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
              required
            />
          </div>
          <div className="w-1/2">
            <FormField
              size="sm"
              label={t('auth.lastName', 'Last Name')}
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
        <Select
          size="sm"
          label={t('profile.campus', 'Campus')}
          value={profileForm.campus}
          onChange={(e) => setProfileForm({ ...profileForm, campus: e.target.value })}
          options={campusOptions}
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
