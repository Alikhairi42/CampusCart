/**
 * The fallback avatar asset path for registration / backend default payloads.
 */
export const DEFAULT_AVATAR_URL = '/default-avatar.svg';

/**
 * Returns true if the given URL is considered empty, unconfigured, or the default avatar asset.
 */
export function isDefaultAvatar(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (
    trimmed === '' ||
    trimmed === DEFAULT_AVATAR_URL ||
    trimmed.endsWith('/default-avatar.svg') ||
    trimmed.includes('default-avatar.svg') ||
    trimmed.startsWith('data:image')
  ) {
    return true;
  }
  return false;
}

/**
 * Resolves a valid absolute URL for registration / API payloads if avatarUrl is empty.
 * Backend's registration validator strictly requires a valid URL format (z.string().url()).
 */
export function getValidAvatarUrl(avatarUrl) {
  if (avatarUrl && typeof avatarUrl === 'string' && (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://'))) {
    return avatarUrl.trim();
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}/default-avatar.svg`;
  }
  return 'https://campuscart.local/default-avatar.svg';
}

/**
 * Reads a File as Data URL (used for local preview in file uploads like product photos).
 */
export function readImageAsDataUrl(file, { onLoaded, onError }) {
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    onError?.('invalid_type');
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    onError?.('too_large');
    return;
  }

  const reader = new FileReader();
  reader.onloadend = () => {
    if (typeof reader.result === 'string') {
      onLoaded(reader.result);
    }
  };
  reader.readAsDataURL(file);
}
