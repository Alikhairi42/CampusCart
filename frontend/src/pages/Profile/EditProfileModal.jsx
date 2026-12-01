import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Trash2 } from 'lucide-react';
import { CAMPUSES } from '../../constants/campuses';
import { ACCEPTED_IMAGE_ATTR, validateImageFile } from '../../utils/upload';
import { useAuth } from '../../context';
import { Modal, Avatar, FormField, Textarea, Select, Button, FormError } from '../../components/ui';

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
  const [avatarFile, setAvatarFile] = useState(null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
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
      setAvatarFile(null);
      setRemoveAvatar(false);
      setError('');
    }
  }, [isOpen, user]);

  const campusOptions = [
    { value: '', label: t('campuses.selectCampus') },
    ...CAMPUSES.filter((c) => c.id !== 'ALL').map((c) => ({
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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      let res;
      if (avatarFile) {
        // Case 1: User uploaded a new avatar file
        const formData = new FormData();
        formData.append('firstName', profileForm.firstName.trim());
        formData.append('lastName', profileForm.lastName.trim());
        formData.append('bio', profileForm.bio.trim());
        formData.append('phone', profileForm.phone.trim());
        if (profileForm.campus) {
          formData.append('campus', profileForm.campus.trim().toUpperCase());
        }
        formData.append('avatar', avatarFile);
        formData.append('removeAvatar', 'false');
        res = await updateProfile(formData);
      } else if (removeAvatar) {
        // Case 2: User explicitly removed the avatar -> send FormData with removeAvatar: 'true'
        const formData = new FormData();
        formData.append('firstName', profileForm.firstName.trim());
        formData.append('lastName', profileForm.lastName.trim());
        formData.append('bio', profileForm.bio.trim());
        formData.append('phone', profileForm.phone.trim());
        if (profileForm.campus) {
          formData.append('campus', profileForm.campus.trim().toUpperCase());
        }
        formData.append('removeAvatar', 'true');
        formData.append('avatarUrl', '');
        res = await updateProfile(formData);
      } else {
        // Case 3: Avatar was untouched -> send JSON without avatar fields (preserves existing avatar in DB)
        res = await updateProfile({
          firstName: profileForm.firstName.trim(),
          lastName: profileForm.lastName.trim(),
          bio: profileForm.bio.trim(),
          phone: profileForm.phone.trim(),
          campus: profileForm.campus ? profileForm.campus.trim().toUpperCase() : '',
        });
      }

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('profile.editProfile')}
      subtitle={t('profile.editProfileDesc')}
      className="max-h-[90vh] overflow-y-auto"
    >
      {/* Hidden file input to pick photo directly from PC */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept={ACCEPTED_IMAGE_ATTR}
        className="hidden"
      />

      {/* Avatar Preview */}
      <div className="flex flex-col items-center justify-center mb-5">
        <Avatar
          size="xl"
          src={profileForm.avatarUrl}
          alt={t('profile.profilePhotoAlt')}
        />

        {/* Buttons for photo: Upload Photo & Remove Photo */}
        <div className="flex items-center gap-2 mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Upload size={14} />}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-semibold"
          >
            {t('profile.uploadPhoto')}
          </Button>

          {profileForm.avatarUrl && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={handleRemovePhoto}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
            >
              {t('profile.removePhoto')}
            </Button>
          )}
        </div>
      </div>

      <form className="space-y-3.5" onSubmit={handleSubmit}>
        {/* First & Last Name side by side */}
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

        {/* Bio */}
        <Textarea
          rows={3}
          label={t('profile.bio')}
          placeholder={t('profile.bioPlaceholder')}
          value={profileForm.bio}
          onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
        />

        {/* Campus */}
        <Select
          size="sm"
          label={t('profile.campus')}
          value={profileForm.campus}
          onChange={(e) => setProfileForm({ ...profileForm, campus: e.target.value })}
          options={campusOptions}
        />

        {/* Phone */}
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
