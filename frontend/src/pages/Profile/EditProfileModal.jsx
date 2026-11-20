import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Trash2 } from 'lucide-react';
import { useAuth } from '../../context';
import { apiUploadAvatar } from '../../api';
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
  const [avatarFile, setAvatarFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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
      setAvatarFile(null);
      setError('');
    }
  }, [isOpen, user]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert(t('profile.uploadTypeError', 'Only image files are allowed.'));
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert(t('profile.uploadSizeError', 'Image size must be under 5MB.'));
      e.target.value = '';
      return;
    }
    setAvatarFile(file);
    const previewUrl = URL.createObjectURL(file);
    setProfileForm((prev) => ({ ...prev, avatarUrl: previewUrl }));

    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    setAvatarFile(null);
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
      let finalAvatarUrl = profileForm.avatarUrl;

      if (avatarFile) {
        try {
          const uploadRes = await apiUploadAvatar(avatarFile);
          if (uploadRes.ok && (uploadRes.data?.data?.avatarUrl || uploadRes.data?.data?.user?.avatarUrl)) {
            finalAvatarUrl = uploadRes.data?.data?.avatarUrl || uploadRes.data?.data?.user?.avatarUrl;
          } else {
            finalAvatarUrl = user?.avatarUrl || '';
          }
        } catch {
          finalAvatarUrl = user?.avatarUrl || '';
        }
      } else if (!profileForm.avatarUrl) {
        finalAvatarUrl = '';
      }

      const res = await updateProfile({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        bio: profileForm.bio.trim(),
        phone: profileForm.phone.trim(),
        campus: profileForm.campus.trim(),
        avatarUrl: finalAvatarUrl,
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
      {/* Hidden file input to pick photo directly from PC */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Avatar */}
      <div className="flex flex-col items-center justify-center mb-6">
        <Avatar
          size="xl"
          src={profileForm.avatarUrl}
          alt="Profile photo"
        />

        {/* Two buttons controlling photo change / removal */}
        <div className="flex items-center gap-2 mt-3.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Upload size={14} />}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-semibold"
          >
            {t('profile.changePhoto', 'Change photo')}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={handleRemovePhoto}
            disabled={!profileForm.avatarUrl}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {t('profile.removePhoto', 'Remove photo')}
          </Button>
        </div>
      </div>

      <form className="space-y-3.5" onSubmit={handleSubmit}>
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
