import { useState, useEffect, useCallback } from 'react';
import { apiGetProducts, apiCreateProduct, apiDeleteProduct } from '../api/client';
import { parseApiError } from '../context';

export default function useListings(filters = {}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const filterKey = typeof filters === 'object' && filters !== null
    ? JSON.stringify(filters)
    : String(filters);

  // Fetch listings from backend
  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const filterParams = typeof filters === 'object' && filters !== null ? filters : {};
      const res = await apiGetProducts(filterParams);

      if (res.ok) {
        const items = Array.isArray(res.data?.data?.items)
          ? res.data.data.items
          : Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setListings(items);
      } else {
        const parsed = parseApiError(res.data, 'errors.generic');
        setError(parsed.i18nKey);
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

  // Create new listing via backend
  const addListing = async (productData) => {
    try {
      const res = await apiCreateProduct(productData);
      if (res.ok) {
        const createdProduct = res.data?.data || res.data;
        setListings((prev) => [createdProduct, ...prev]);
        return { success: true, data: createdProduct };
      }
      const parsed = parseApiError(res.data, 'errors.generic');
      return {
        success: false,
        code: parsed.code,
        i18nKey: parsed.i18nKey,
        message: res.data?.error?.message || null,
      };
    } catch {
      return { success: false, code: null, i18nKey: 'errors.networkError' };
    }
  };

  // Delete listing via backend
  const deleteListing = async (productId) => {
    try {
      const res = await apiDeleteProduct(productId);
      if (res.ok) {
        setListings((prev) => prev.filter((item) => item.id !== productId));
        return { success: true };
      }
      const parsed = parseApiError(res.data, 'errors.generic');
      return {
        success: false,
        code: parsed.code,
        i18nKey: parsed.i18nKey,
        message: res.data?.error?.message || null,
      };
    } catch {
      return { success: false, code: null, i18nKey: 'errors.networkError' };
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
