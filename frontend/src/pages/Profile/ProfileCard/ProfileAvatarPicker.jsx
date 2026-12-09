import React from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ACCEPTED_IMAGE_ATTR } from '../../../utils/upload';
import { Avatar, Button, getIconStyle } from '../../../components/ui';

export default function ProfileAvatarPicker({
  avatarUrl,
  fileInputRef,
  onUpload,
  onRemove,
}) {
  const { t } = useTranslation();

  return (
    <>
      <input
        type="file"
        ref={fileInputRef}
        onChange={onUpload}
        accept={ACCEPTED_IMAGE_ATTR}
        className="hidden"
      />

      <div className="flex flex-col items-center justify-center mb-6">
        <Avatar size="xl" src={avatarUrl} alt={t('profile.profilePhotoAlt')} />

        <div className="flex items-center gap-2 mt-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            icon={<Upload className={getIconStyle('xs')} />}
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-bold"
          >
            {t('profile.uploadPhoto')}
          </Button>

          {avatarUrl && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<Trash2 className={getIconStyle('xs')} />}
              onClick={onRemove}
              className="text-xs font-bold text-danger-600 hover:bg-danger-50 border-danger-200"
            >
              {t('profile.removePhoto')}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
