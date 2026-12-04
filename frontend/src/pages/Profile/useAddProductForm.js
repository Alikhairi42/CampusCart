import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SELECTABLE_CAMPUSES } from '../../constants/campuses';
import { MAX_PRODUCT_IMAGES, validateImageFile } from '../../utils/upload';
import { buildProductFormData, validateProductFields } from '../../utils/productForm';
import { useAuth } from '../../context';
import useCategories from '../../hooks/useCategories';

const INITIAL_PRODUCT_FORM = {
  title: '',
  price: '',
  categoryId: '',
  campus: SELECTABLE_CAMPUSES[0]?.id || 'Rabat',
  location: SELECTABLE_CAMPUSES[0]?.id || 'Rabat',
  type: 'ITEM',
  description: '',
  images: [],
};

const revokePreviews = (images) => {
  images?.forEach((img) => {
    if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
  });
};

/**
 * Manages product creation form state, multi-image previews, validation, and submission.
 */
export default function useAddProductForm({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { categories: backendCategories } = useCategories(isOpen);

  const [productForm, setProductForm] = useState(INITIAL_PRODUCT_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setIsSubmitting(false);

    const userCampusMatch = SELECTABLE_CAMPUSES.find(
      (c) => c.id.toLowerCase() === (user?.campus || '').toLowerCase()
    )?.id;
    const defaultCampus = userCampusMatch || SELECTABLE_CAMPUSES[0]?.id || 'Rabat';

    setProductForm((prev) => {
      revokePreviews(prev.images);
      return {
        ...INITIAL_PRODUCT_FORM,
        campus: defaultCampus,
        location: defaultCampus,
        categoryId: backendCategories[0]?.id ? String(backendCategories[0].id) : '',
      };
    });
  }, [isOpen, user?.campus]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (isOpen && backendCategories.length > 0) {
      setProductForm((prev) =>
        prev.categoryId ? prev : { ...prev, categoryId: String(backendCategories[0].id) }
      );
    }
  }, [isOpen, backendCategories]);

  const handleClose = () => {
    revokePreviews(productForm.images);
    onClose();
  };

  const handleImageUpload = (e) => {
    const rawFiles = e.target.files ? Array.from(e.target.files) : [];
    if (rawFiles.length === 0) return;

    const remainingSlots = MAX_PRODUCT_IMAGES - productForm.images.length;
    if (remainingSlots <= 0) {
      setError(t('profile.maxPhotosAlert'));
      e.target.value = '';
      return;
    }

    const newImages = [];
    let firstError = '';
    rawFiles.slice(0, remainingSlots).forEach((file) => {
      const validationError = validateImageFile(file);
      if (validationError) {
        if (!firstError) firstError = t(validationError);
        return;
      }
      newImages.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        previewUrl: URL.createObjectURL(file),
        file,
      });
    });

    if (rawFiles.length > remainingSlots && !firstError) {
      firstError = t('profile.maxPhotosAlert');
    }

    setError(firstError);
    if (newImages.length > 0) {
      setProductForm((prev) => ({
        ...prev,
        images: [...prev.images, ...newImages].slice(0, MAX_PRODUCT_IMAGES),
      }));
    }
    e.target.value = '';
  };

  const handleRemoveImage = (idToRemove) => {
    setProductForm((prev) => {
      const removed = prev.images.find((img) => img.id === idToRemove);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return { ...prev, images: prev.images.filter((img) => img.id !== idToRemove) };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validated = validateProductFields(productForm);
    if (validated.errorKey) return setError(t(validated.errorKey));

    setIsSubmitting(true);
    try {
      const formData = buildProductFormData({
        ...validated,
        location: productForm.location || productForm.campus || 'RABAT',
        description: productForm.description,
        images: productForm.images,
      });

      if (onAdd) {
        const res = await onAdd(formData);
        if (res && res.success === false) {
          setError(res.message || t('errors.publishListingFailed'));
          return;
        }
      }
      handleClose();
      if (onAdd) {
        window.location.reload();
      }
    } catch (err) {
      setError(err?.message || t('errors.publishListingFailed'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryOptions = backendCategories.map((cat) => ({
    value: cat.id,
    label: cat.name ? t(`categories.${cat.name.toLowerCase()}`, cat.name) : t('marketplace.categories'),
  }));

  return {
    productForm,
    setProductForm,
    categoryOptions,
    isSubmitting,
    error,
    handleClose,
    handleImageUpload,
    handleRemoveImage,
    handleSubmit,
  };
}
