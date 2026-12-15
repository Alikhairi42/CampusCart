
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((email || '').trim());
}


export function isStrongPassword(password) {
  const value = password || '';
  return value.length >= 8 && /[A-Z]/.test(value) && /[0-9]/.test(value);
}


export function isValidPhone(phone) {
  return /^\d{10,15}$/.test((phone || '').trim());
}
