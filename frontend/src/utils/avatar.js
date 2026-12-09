/**
 * Returns true if the given URL is considered empty, unconfigured, or a legacy default avatar asset.
 */
export function isDefaultAvatar(url) {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (
    trimmed === '' ||
    trimmed === '/default-avatar.svg' ||
    trimmed.endsWith('/default-avatar.svg') ||
    trimmed.includes('default-avatar.svg')
  ) {
    return true;
  }
  return false;
}
