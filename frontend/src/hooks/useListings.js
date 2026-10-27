import { useState, useEffect } from 'react';

const STORAGE_KEY = 'campus_cart_listings';

function readListings() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveListings(listings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    window.dispatchEvent(new Event('listings_updated'));
  } catch (err) {
    console.warn('Storage save error:', err);
  }
}

export default function useListings() {
  const [listings, setListings] = useState(readListings);

  useEffect(() => {
    const update = () => setListings(readListings());
    window.addEventListener('listings_updated', update);
    window.addEventListener('storage', update);
    return () => {
      window.removeEventListener('listings_updated', update);
      window.removeEventListener('storage', update);
    };
  }, []);

  return [listings, setListings];
}
