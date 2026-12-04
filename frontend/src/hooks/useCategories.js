import { useState, useEffect } from 'react';
import { api } from '../api';

export default function useCategories(enabled = true) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;
    setLoading(true);

    api.get('/category')
      .then((res) => {
        if (isMounted && Array.isArray(res?.data)) setCategories(res.data);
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
