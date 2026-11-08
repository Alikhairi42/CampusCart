import React, { useState, useEffect } from 'react';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '../../constants/categories';
import { readImageAsDataUrl } from '../../context';
import { apiGetCategories, apiUploadProductImage } from '../../api';
import { Modal, FormField, Textarea, Select, Button, FormError } from '../../components/ui';

const INITIAL_PRODUCT_FORM = {
  title: '',
  price: '',
  categoryId: 1,
  type: 'ITEM',
  description: '',
  images: [],
};

export default function AddProductModal({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const [productForm, setProductForm] = useState(INITIAL_PRODUCT_FORM);
  const [backendCategories, setBackendCategories] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Fetch real categories from backend database when modal opens
  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      setError('');
      setIsSubmitting(false);

      apiGetCategories()
        .then((res) => {
          if (!isMounted) return;
          const cats = res.ok && Array.isArray(res.data?.data?.category)
            ? res.data.data.category
            : [];
          setBackendCategories(cats);
          setProductForm({
            ...INITIAL_PRODUCT_FORM,
            categoryId: cats[0]?.id || 1,
          });
        })
        .catch(() => {
          if (isMounted) {
            setProductForm({ ...INITIAL_PRODUCT_FORM, categoryId: 1 });
          }
        });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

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
              file, // Keep raw File object to upload to backend on submit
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const titleTrimmed = productForm.title.trim();
    if (!titleTrimmed) {
      setError(t('profile.titleRequired', 'Title is required'));
      return;
    }

    const numPrice = Number.parseFloat(productForm.price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      setError(t('profile.priceRequired', 'Valid price is required'));
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Upload any pending image files to /api/products/upload per backend requirement
      const uploadedUrls = [];
      for (const img of productForm.images) {
        if (img.url) {
          uploadedUrls.push(img.url);
        } else if (img.file) {
          const upRes = await apiUploadProductImage(img.file);
          if (upRes.ok && upRes.data?.url) {
            uploadedUrls.push(upRes.data.url);
          } else {
            const uploadError = upRes.data?.error?.message || t('errors.imageUploadFailed', 'Failed to upload image. Please try again.');
            setError(uploadError);
            setIsSubmitting(false);
            return;
          }
        }
      }

      // 2. Resolve categoryId as positive integer
      let resolvedCategoryId = Number.parseInt(productForm.categoryId, 10);
      if (!Number.isInteger(resolvedCategoryId) || resolvedCategoryId <= 0) {
        resolvedCategoryId = backendCategories[0]?.id || 1;
      }

      const payload = {
        title: titleTrimmed,
        price: Math.round(numPrice * 100) / 100,
        categoryId: resolvedCategoryId,
        description: productForm.description.trim(),
        images: uploadedUrls,
      };

      if (onAdd) {
        const res = await onAdd(payload);
        if (res && res.success === false) {
          setError(res.message || t(res.i18nKey || 'errors.generic'));
          setIsSubmitting(false);
          return;
        }
      }

      onClose();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Build options matching marketplace categories and mapping to real backend category IDs
  const categoryOptions = CATEGORIES.filter((c) => c.id !== 'ALL').map((cat, idx) => {
    // 1. Direct match by slug or name
    const directMatch = backendCategories.find(
      (b) =>
        (b.slug && b.slug.toLowerCase() === cat.slug.toLowerCase()) ||
        (b.name && b.name.toLowerCase() === cat.defaultName.toLowerCase())
    );

    // 2. Semantic fallback if backend still only has the 3 initial categories
    let mappedId = directMatch?.id;
    if (!mappedId && backendCategories.length > 0) {
      if (cat.id === 'CLOTHING') {
        mappedId = backendCategories.find((b) => b.slug === 'clothes' || b.name === 'clothes')?.id;
      } else if (cat.id === 'SMART_DEVICES') {
        mappedId = backendCategories.find((b) => b.slug === 'electronics' || b.name === 'electronics')?.id;
      }
      mappedId = mappedId || backendCategories[0]?.id || idx + 1;
    }

    return {
      value: mappedId || idx + 1,
      label: t(cat.nameKey, cat.defaultName),
    };
  });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={t('profile.addNewListing')}
      className="max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <FormField
          size="sm"
          label={t('profile.productTitle')}
          placeholder={t('profile.productTitlePlaceholder') || 'Title'}
          value={productForm.title}
          onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
          required
        />

        {/* Price & Category side by side */}
        <div className="grid grid-cols-2 gap-3">
          <FormField
            type="number"
            step="0.01"
            min="0"
            label={(t('profile.price') || 'Price').replace('($)', '').trim()}
            placeholder="0.00"
            value={productForm.price}
            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
            className="[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            required
          />

          <Select
            label={t('marketplace.categories', 'Category')}
            options={categoryOptions}
            value={productForm.categoryId}
            onChange={(e) => {
              const catId = Number.parseInt(e.target.value, 10);
              setProductForm({
                ...productForm,
                categoryId: catId,
              });
            }}
          />
        </div>

        {/* Description */}
        <Textarea
          rows={3}
          label={t('profile.description')}
          placeholder={t('profile.descriptionPlaceholder') || 'Description...'}
          value={productForm.description}
          onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
        />

        {/* Images Upload & Previews */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700">
              {t('profile.productImages')}
            </label>
            <span className="text-xs font-semibold text-slate-400">
              {productForm.images.length}/6
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {productForm.images.map((img) => (
              <div
                key={img.id}
                className="relative w-16 h-16 rounded-xl border border-slate-200 overflow-hidden group bg-slate-50 shadow-2xs"
              >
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
              <label className="w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/20 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-600 cursor-pointer transition-colors bg-slate-50/50">
                <Camera size={16} />
                <span className="text-[10px] mt-0.5 font-bold">{t('profile.addPhoto', 'Add')}</span>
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

        <FormError message={error} />

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            {t('profile.cancel')}
          </Button>

          <Button
            type="submit"
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
          >
            {isSubmitting ? t('common.saving', 'Publishing...') : t('profile.publishListing')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
