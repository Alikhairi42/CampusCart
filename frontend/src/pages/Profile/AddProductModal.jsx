import React, { useState, useEffect } from 'react';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '../../constants/categories';
import { readImageAsDataUrl } from '../../context';

const INITIAL_PRODUCT_FORM = {
  title: '',
  price: '',
  category: 'SMART_DEVICES',
  type: 'ITEM',
  description: '',
  images: [],
};

export default function AddProductModal({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const [productForm, setProductForm] = useState(INITIAL_PRODUCT_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setProductForm(INITIAL_PRODUCT_FORM);
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = (e) => {
    const rawFiles = e.target.files ? Array.from(e.target.files) : [];
    if (rawFiles.length === 0) return;

    const currentCount = productForm.images.length;
    if (currentCount >= 6) {
      alert(t('profile.maxPhotosAlert', 'Maximum 6 photos allowed'));
      e.target.value = '';
      return;
    }

    const remainingSlots = 6 - currentCount;
    if (rawFiles.length > remainingSlots) {
      alert(t('profile.maxPhotosAlert', 'Maximum 6 photos allowed'));
    }

    const files = rawFiles.slice(0, remainingSlots);

    files.forEach((file) => {
      readImageAsDataUrl(file, {
        onLoaded: (dataUrl) => {
          setProductForm((prev) => {
            if (prev.images.length >= 6) return prev;
            const newImage = {
              id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
              dataUrl,
            };
            return {
              ...prev,
              images: [...prev.images, newImage].slice(0, 6),
            };
          });
        },
        onError: (err) => {
          alert(
            err === 'invalid_type'
              ? t('profile.uploadTypeError', 'File must be an image')
              : t('profile.uploadSizeError', 'Image size must be under 5MB')
          );
        },
      });
    });

    e.target.value = '';
  };

  const handleRemoveImage = (idToRemove) => {
    setProductForm((prev) => ({
      ...prev,
      images: prev.images.filter((img) => img.id !== idToRemove),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!productForm.title.trim()) {
      setError(t('profile.titleRequired', 'Title is required'));
      return;
    }

    const numPrice = Number.parseFloat(productForm.price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      setError(t('profile.priceRequired', 'Please enter a valid price'));
      return;
    }

    if (onAdd) {
      onAdd({
        ...productForm,
        images: productForm.images.map((img) => img.dataUrl).slice(0, 6),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl relative my-8 border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="text-base font-bold text-slate-900">
            {t('profile.addNewListing')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Title */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('profile.productTitle')} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={productForm.title}
              onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
              placeholder={t('profile.productTitlePlaceholder') || 'Title'}
              required
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          {/* Price & Type */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {(t('profile.price') || 'Price').replace('($)', '').trim()} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={productForm.price}
                onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                placeholder="0.00"
                required
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:m-0"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {t('marketplace.categories', 'Category')}
              </label>
              <select
                value={productForm.category || 'SMART_DEVICES'}
                onChange={(e) => {
                  const catId = e.target.value;
                  const isService = catId === 'DIGITAL_SERVICES';
                  setProductForm({ 
                    ...productForm, 
                    category: catId, 
                    type: isService ? 'SERVICE' : 'ITEM' 
                  });
                }}
                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 cursor-pointer"
              >
                {CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                  <option key={c.id} value={c.id}>
                    {t(c.nameKey, c.defaultName)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t('profile.description')}
            </label>
            <textarea
              rows="3"
              value={productForm.description}
              onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
              placeholder={t('profile.descriptionPlaceholder') || 'Description...'}
              className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
            />
          </div>

          {/* Images */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-medium text-slate-700">
                {t('profile.productImages')}
              </label>
              <span className="text-xs font-medium text-slate-400">
                {productForm.images.length}/6
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {productForm.images.map((img) => (
                <div key={img.id} className="relative w-16 h-16 rounded-lg border border-slate-200 overflow-hidden group bg-slate-50">
                  <img src={img.dataUrl} alt="Product upload preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(img.id)}
                    className="absolute top-1 right-1 p-0.5 bg-black/60 text-white rounded hover:bg-black transition-colors cursor-pointer"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}

              {productForm.images.length < 6 && (
                <label className="w-16 h-16 rounded-lg border border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:text-slate-600 hover:border-slate-400 cursor-pointer transition-colors bg-slate-50">
                  <Camera size={16} />
                  <span className="text-[9px] mt-0.5 font-medium">{t('profile.addPhoto', 'Add')}</span>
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
          </div>

          {/* Error Message */}
          {error && (
            <p className="text-xs text-red-500">{error}</p>
          )}

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              {t('profile.cancel')}
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
            >
              {t('profile.publishListing')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
