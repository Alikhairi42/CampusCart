import React from 'react';
import { useTranslation } from 'react-i18next';
import { SELECTABLE_CAMPUSES } from '../../constants/campuses';
import { Modal, FormField, Textarea, Select, Button, FormError, FilterPill } from '../../components/ui';
import useAddProductForm from './useAddProductForm';
import ProductImageUploader from './ProductImageUploader';

/**
 * Modal for publishing a new marketplace listing with campus, category, and photos.
 */
export default function AddProductModal({ isOpen, onClose, onAdd }) {
  const { t } = useTranslation();
  const {
    productForm,
    setProductForm,
    categoryOptions,
    isSubmitting,
    error,
    handleClose,
    handleImageUpload,
    handleRemoveImage,
    handleSubmit,
  } = useAddProductForm({ isOpen, onClose, onAdd });

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={t('profile.addNewListing')}
      className="max-h-[90vh] overflow-y-auto"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormField
          size="sm"
          label={t('profile.productTitle')}
          placeholder={t('profile.productTitlePlaceholder')}
          value={productForm.title}
          onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
          required
        />

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold text-slate-700">
              {t('campuses.title')}
            </label>
            <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
              {t(`campuses.${productForm.campus?.toLowerCase()}`)}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {SELECTABLE_CAMPUSES.map((campus) => (
              <FilterPill
                key={campus.id}
                label={t(campus.nameKey)}
                isSelected={productForm.campus === campus.id}
                onClick={() =>
                  setProductForm((prev) => ({ ...prev, campus: campus.id, location: campus.id }))
                }
              />
            ))}
          </div>
        </div>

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
            label={t('marketplace.categories')}
            options={categoryOptions}
            value={productForm.categoryId}
            onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
          />
        </div>

        <Textarea
          rows={3}
          label={t('profile.description')}
          placeholder={t('profile.descriptionPlaceholder') || 'Description...'}
          value={productForm.description}
          onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
        />

        <ProductImageUploader
          images={productForm.images}
          onUpload={handleImageUpload}
          onRemove={handleRemoveImage}
        />

        <FormError message={error} />

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" size="sm" onClick={handleClose} disabled={isSubmitting}>
            {t('profile.cancel')}
          </Button>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            {isSubmitting ? t('common.saving') : t('profile.publishListing')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
