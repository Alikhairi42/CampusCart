/**
 * Validate basic email format.
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}

/**
 * Validate signup password requirements (min 8 chars, 1 uppercase, 1 digit).
 * @param {string} password
 * @returns {boolean}
 */
export function isStrongPassword(password) {
  const value = password || '';
  return value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value);
}

/**
 * Validate a 6-digit TOTP two-factor authentication code.
 * @param {string} code
 * @returns {boolean}
 */
export function isValidTwoFactorCode(code) {
  return /^\d{6}$/.test((code || '').trim());
}
