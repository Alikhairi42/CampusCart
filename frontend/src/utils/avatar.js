const DEFAULT_AVATAR_KEYWORDS = ['default', 'dicebear.com', 'default-avatar', 'ui-avatars.com'];

export const DEFAULT_AVATAR_URL = 'https://ui-avatars.com/api/?name=User&background=f1f5f9&color=94a3b8';

export function isDefaultAvatar(url) {
  if (!url || typeof url !== 'string') return true;
  const clean = url.trim().toLowerCase();
  return DEFAULT_AVATAR_KEYWORDS.some((kw) => clean.includes(kw));
}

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
