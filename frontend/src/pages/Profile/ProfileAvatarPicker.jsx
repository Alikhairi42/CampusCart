import React from 'react';
import { useTranslation } from 'react-i18next';
import { Upload, Trash2 } from 'lucide-react';
import { ACCEPTED_IMAGE_ATTR } from '../../utils/upload';
import { Avatar, Button } from '../../components/ui';

/**
 * Profile avatar preview with upload and remove action buttons.
 */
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

      <div className="flex flex-col items-center justify-center mb-5">
        <Avatar size="xl" src={avatarUrl} alt={t('profile.profilePhotoAlt')} />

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

          {avatarUrl && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={<Trash2 size={14} />}
              onClick={onRemove}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border-rose-200"
            >
              {t('profile.removePhoto')}
            </Button>
          )}
        </div>
      </div>
    </>
  );
}
