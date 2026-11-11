import React, { useState, useEffect } from 'react';
import { Camera, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CATEGORIES } from '../../constants/categories';
import { CAMPUSES } from '../../constants/campuses';
import { readImageAsDataUrl, useAuth } from '../../context';
import { apiGetCategories } from '../../api';
import { Modal, FormField, Textarea, Select, Button, FormError, FilterPill } from '../../components/ui';

const availableCategories = CATEGORIES.filter((c) => c.id !== 'ALL');
const availableCampuses = CAMPUSES.filter((c) => c.id !== 'ALL');

const INITIAL_PRODUCT_FORM = {
  title: '',
  price: '',
  categoryId: availableCategories[0]?.id || 1,
  campus: availableCampuses[0]?.id || 'Rabat',
  location: availableCampuses[0]?.id || 'Rabat',
  type: 'ITEM',
  description: '',
  images: [],
};

export default function AddProductModal({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [productForm, setProductForm] = useState(INITIAL_PRODUCT_FORM);
  const [backendCategories, setBackendCategories] = useState(availableCategories);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    if (isOpen) {
      setError('');
      setIsSubmitting(false);

      const userCampusMatch = availableCampuses.find(
        (c) => c.id.toLowerCase() === (user?.campus || '').toLowerCase()
      )?.id;
      const defaultCampus = userCampusMatch || availableCampuses[0]?.id || 'Rabat';

      apiGetCategories()
        .then((res) => {
          if (!isMounted) return;
          const cats = res.ok && Array.isArray(res.data?.data?.category)
            ? res.data.data.category
            : availableCategories;
          setBackendCategories(cats);
          setProductForm((prev) => ({
            ...prev,
            title: '',
            price: '',
            description: '',
            images: [],
            campus: defaultCampus,
            location: defaultCampus,
            categoryId: cats[0]?.id || 1,
          }));
        })
        .catch(() => {
          if (!isMounted) return;
          setProductForm((prev) => ({
            ...prev,
            title: '',
            price: '',
            description: '',
            images: [],
            campus: defaultCampus,
            location: defaultCampus,
            categoryId: availableCategories[0]?.id || 1,
          }));
        });
    }
    return () => {
      isMounted = false;
    };
  }, [isOpen, user?.campus]);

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
      const numericCatId = Number.parseInt(productForm.categoryId, 10);
      const resolvedCategoryId = !Number.isNaN(numericCatId) ? numericCatId : productForm.categoryId;

      // Send product fields and actual image files together as FormData to /api/products
      const formData = new FormData();
      formData.append('title', titleTrimmed);
      formData.append('price', String(Math.round(numPrice * 100) / 100));
      formData.append('categoryId', String(resolvedCategoryId));
      const campusUpper = String(productForm.campus || 'RABAT').toUpperCase();
      formData.append('location', campusUpper);
      formData.append('campus', campusUpper);
      if (productForm.description?.trim()) {
        formData.append('description', productForm.description.trim());
      }

      productForm.images.forEach((img) => {
        if (img.file instanceof File || img.file instanceof Blob) {
          formData.append('images', img.file);
        } else if (img instanceof File || img instanceof Blob) {
          formData.append('images', img);
        } else if (typeof img.dataUrl === 'string' && img.dataUrl.startsWith('data:')) {
          try {
            const arr = img.dataUrl.split(',');
            const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/png';
            const bstr = atob(arr[1]);
            let n = bstr.length;
            const u8arr = new Uint8Array(n);
            while (n--) {
              u8arr[n] = bstr.charCodeAt(n);
            }
            const blob = new Blob([u8arr], { type: mime });
            formData.append('images', blob, 'image.png');
          } catch {
            // ignore malformed dataUrl
          }
        }
      });

      if (onAdd) {
        const res = await onAdd(formData);
        if (res && res.success === false) {
          setError(res.message || t(res.i18nKey || 'errors.generic'));
          setIsSubmitting(false);
          return;
        }
      }

      onClose();
    } catch (err) {
      setError(err?.message || t('errors.generic'));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Build options directly from backend categories with their IDs
  const categoryOptions = backendCategories.map((cat) => ({
    value: cat.id,
    label: cat.name
      ? (cat.name.charAt(0).toUpperCase() + cat.name.slice(1))
      : (cat.defaultName || `Category ${cat.id}`),
  }));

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

        {/* Campuses Selection (Rabat, Khouribga, Benguerir, Tetouan) */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700">
              {t('campuses.title', 'Campus')}
            </label>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
              {productForm.campus}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {availableCampuses.map((campus) => (
              <FilterPill
                key={campus.id}
                label={t(campus.nameKey, campus.defaultName)}
                isSelected={productForm.campus === campus.id}
                onClick={() =>
                  setProductForm((prev) => ({
                    ...prev,
                    campus: campus.id,
                    location: campus.id,
                  }))
                }
              />
            ))}
          </div>
        </div>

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
              setProductForm({
                ...productForm,
                categoryId: e.target.value,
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
