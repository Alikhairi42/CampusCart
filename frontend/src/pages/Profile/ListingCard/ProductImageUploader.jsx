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
        <label className="block text-xs font-bold text-slate-700">
          {t('profile.productImages')}
        </label>
        <span className="text-xs font-bold text-slate-400">
          {images.length}/{MAX_PRODUCT_IMAGES}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {images.map((img) => (
          <div
            key={img.id}
            className="relative w-16 h-16 rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shadow-sm"
          >
            <img
              src={img.previewUrl}
              alt={t('profile.productPreviewAlt')}
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={() => onRemove(img.id)}
              className="absolute top-1 right-1 rtl:right-auto rtl:left-1 p-1 bg-slate-900 text-white rounded hover:bg-black cursor-pointer"
            >
              <X className={getIconStyle('xs')} />
            </button>
          </div>
        ))}

        {images.length < MAX_PRODUCT_IMAGES && (
          <label className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 cursor-pointer bg-slate-50">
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
