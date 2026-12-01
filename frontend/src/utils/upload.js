export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPTED_IMAGE_ATTR = 'image/jpeg,image/png,image/webp';
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 6;

/**
 * Validate a selected image file against backend multer limits (JPEG/PNG/WebP, max 5MB).
 * Returns an i18n error key when invalid, or null when valid.
 */
export function validateImageFile(file) {
  if (!file || !ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'profile.uploadTypeError';
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return 'profile.uploadSizeError';
  }
  return null;
}
