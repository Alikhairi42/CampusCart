/**
 * Build a FormData payload for creating a product listing.
 */
export function buildProductFormData({ title, price, categoryId, location, description, images }) {
  const formData = new FormData();
  formData.append('title', title);
  formData.append('price', String(price));
  formData.append('categoryId', String(categoryId));
  formData.append('location', String(location || 'RABAT').toUpperCase());
  if (description?.trim()) {
    formData.append('description', description.trim());
  }
  images?.forEach((img) => {
    const file = img?.file || img;
    if (file) formData.append('images', file);
  });
  return formData;
}

/**
 * Validate product form fields before submission.
 * Returns `{ errorKey }` on failure, or `{ title, price, categoryId }` on success.
 */
export function validateProductFields(productForm) {
  const title = productForm.title.trim();
  if (!title) return { errorKey: 'profile.titleRequired' };

  const price = Number.parseFloat(productForm.price);
  if (Number.isNaN(price) || price < 0) return { errorKey: 'profile.priceRequired' };

  const categoryId = Number.parseInt(productForm.categoryId, 10);
  if (!categoryId || Number.isNaN(categoryId)) return { errorKey: 'profile.categoryRequired' };

  return { title, price, categoryId };
}
