import React from 'react';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ACCEPTED_IMAGE_ATTR, MAX_PRODUCT_IMAGES } from '../../../utils/upload';
import { getIconStyle } from '../../../components/ui';

// Shows product previews and controls for adding or removing photos.
export default function ProductImageUploader({ images, onUpload, onRemove }) {
  const { t } = useTranslation();

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-xs font-bold text-neutral-700">
          {t('profile.productImages')}
        </label>
        <span className="text-xs font-bold text-neutral-400">
          {images.length}/{MAX_PRODUCT_IMAGES}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {images.map((img) => (
          <div
            key={img.id}
            className="relative w-16 h-16 rounded-xl border border-neutral-200 overflow-hidden bg-neutral-50 shadow-sm"
          >
            <img
              src={img.previewUrl}
              alt={t('profile.productPreviewAlt')}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(img.id)}
              className="absolute top-1 right-1 rtl:right-auto rtl:left-1 p-1 bg-neutral-900 text-white rounded hover:bg-black cursor-pointer"
            >
              <X className={getIconStyle('xs')} />
            </button>
          </div>
        ))}

        {images.length < MAX_PRODUCT_IMAGES && (
          <label className="w-16 h-16 rounded-xl border-2 border-dashed border-neutral-200 hover:border-primary-400 hover:bg-primary-50 flex flex-col items-center justify-center text-neutral-400 hover:text-primary-600 cursor-pointer bg-neutral-50">
            <Camera className={getIconStyle('sm')} />
            <span className="text-xs mt-1 font-bold">{t('profile.addPhoto')}</span>
            <input
              type="file"
              accept={ACCEPTED_IMAGE_ATTR}
              multiple
              className="hidden"
              onChange={onUpload}
            />
          </label>
        )}
      </div>
    </div>
  );
}
