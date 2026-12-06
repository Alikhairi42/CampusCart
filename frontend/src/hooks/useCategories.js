import { useState, useEffect } from 'react';
import { api } from '../api';

export default function useCategories(enabled = true) {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    if (!enabled) return;

    let isMounted = true;

    api.get('/category')
      .then((res) => {
        if (isMounted && Array.isArray(res?.data)) setCategories(res.data);
      })
      .catch(() => {
        if (isMounted) setCategories([]);
      });

    return () => {
      isMounted = false;
    };
  }, [enabled]);

  return { categories };
}
