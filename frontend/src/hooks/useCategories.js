import { useState, useEffect } from 'react';
import { apiGetCategories } from '../api';

/**
 * Fetch product categories from `/api/category` when `enabled` is true.
 */
export default function useCategories(enabled = true) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;
    setLoading(true);

    apiGetCategories()
      .then((res) => {
        if (isMounted && res.ok && Array.isArray(res.data?.data)) {
          setCategories(res.data.data);
        }
      })
      .catch(() => {
        if (isMounted) setCategories([]);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [enabled]);

  return { categories, loading };
}
