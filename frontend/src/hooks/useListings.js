import { useState, useEffect, useCallback } from 'react';
import { apiGetProducts, apiCreateProduct, apiDeleteProduct } from '../api/client';
import { parseApiError } from '../context';

export default function useListings(filters = {}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filterKey = JSON.stringify(filters);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiGetProducts(filters);

      if (res.ok) {
        setListings(res.data?.data?.items || []);
      } else {
        setError(parseApiError(res.data).i18nKey);
      }
    } catch {
      setError('errors.networkError');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterKey]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  const addListing = async (productData) => {
    try {
      const res = await apiCreateProduct(productData);
      if (res.ok) {
        const item = res.data?.data;
        setListings((prev) => [item, ...prev]);
        return { success: true, data: item };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
    }
  };

  const deleteListing = async (productId) => {
    try {
      const res = await apiDeleteProduct(productId);
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item.id !== productId));
        return { success: true };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
    }
  };

  return [
    listings,
    setListings,
    {
      loading,
      error,
      refresh: fetchListings,
      addListing,
      deleteListing,
    },
  ];
}
