import React, { useState, useEffect } from 'react';
import { Camera, X, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AddProductModal({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const [productForm, setProductForm] = useState({
    title: '',
    price: '',
    type: 'ITEM',
    description: '',
    images: [],
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setProductForm({
        title: '',
        price: '',
        type: 'ITEM',
        description: '',
        images: [],
      });
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    const rawFiles = e.target.files ? Array.from(e.target.files) : [];
    if (rawFiles.length === 0) return;

    const remainingSlots = 6 - productForm.images.length;
    if (remainingSlots <= 0) return;

    const files = rawFiles.slice(0, remainingSlots);

    files.forEach((file) => {
      if (!file.type.startsWith('image/')) {
        alert(t('profile.uploadTypeError', 'File must be an image'));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(t('profile.uploadSizeError', 'Image size must be under 5MB'));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        setProductForm((prev) => {
          if (prev.images.length >= 6) return prev;
          return {
            ...prev,
            images: [...prev.images, reader.result],
          };
        });
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  const handleRemoveImage = (indexToRemove) => {
    setProductForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!productForm.title.trim()) {
      setError(t('profile.titleRequired', 'Product title is required'));
      return;
    }

    const numPrice = Number.parseFloat(productForm.price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      setError(t('profile.priceRequired', 'Please enter a valid price'));
      return;
    }

    if (onAdd) {
      onAdd(productForm);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl relative my-8 border border-slate-100 max-h-[90vh] flex flex-col">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 p-2 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"
        >
          <X size={18} />
        </button>

        <h2 className="text-2xl font-black text-slate-900 mb-6">
          {t('profile.addNewListing')}
        </h2>

        <form onSubmit={handleSubmit} className="overflow-y-auto pr-1 space-y-4 flex-grow">
          {/* Title & Price */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t('profile.productTitle')} <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={productForm.title}
                onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                placeholder={t('profile.productTitlePlaceholder') || 'e.g. Mechanical Keyboard'}
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t('profile.price')} ($) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                placeholder="25.00"
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {/* Type Selector (Physical Item vs Digital Service) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t('marketplace.type', 'Listing Type')}
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setProductForm({ ...productForm, type: 'ITEM' })}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${productForm.type === 'ITEM'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {productForm.type === 'ITEM' && <Check size={14} />}
                <span>{t('marketplace.items', 'Physical Item')}</span>
              </button>
              <button
                type="button"
                onClick={() => setProductForm({ ...productForm, type: 'SERVICE' })}
                className={`py-2.5 px-4 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-2 ${productForm.type === 'SERVICE'
                    ? 'bg-indigo-50 border-indigo-500 text-indigo-700'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
              >
                {productForm.type === 'SERVICE' && <Check size={14} />}
                <span>{t('marketplace.services', 'Digital / Service')}</span>
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t('profile.description')}
            </label>
            <textarea
              rows="3"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder={t('profile.descriptionPlaceholder') || 'Describe your item, its condition, and meetup location...'}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Images Upload */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1 flex justify-between">
              <span>{t('profile.productImages')}</span>
              <span className="text-slate-400 font-normal text-xs">
                {productForm.images.length}/6 {t('profile.uploaded')}
              </span>
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-2">
              {productForm.images.map((img, idx) => (
                <div key={`upload-img-${idx}`} className="relative aspect-square rounded-xl border border-slate-200 overflow-hidden group bg-slate-100">
                  <img src={img} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    title="Remove"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}

              {productForm.images.length < 6 && (
                <label className="aspect-square rounded-xl border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 hover:border-indigo-400 hover:bg-indigo-50/50 transition-colors cursor-pointer">
                  <Camera size={22} className="mb-1" />
                  <span className="text-[10px] font-bold uppercase">{t('profile.addPhoto')}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              )}
            </div>
            <p className="text-[11px] text-slate-400">{t('profile.uploadHelp')}</p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors text-sm"
            >
              {t('profile.cancel')}
            </button>
            <button
              type="submit"
              className="flex-[2] bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 text-sm cursor-pointer"
            >
              {t('profile.publishListing')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
