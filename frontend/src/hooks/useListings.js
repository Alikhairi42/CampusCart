import { useState, useEffect, useCallback } from 'react';
import { apiGetProducts, apiCreateProduct, apiDeleteProduct } from '../api/client';
import { parseApiError } from '../context';

export default function useListings(filters = {}) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
    limit: 12,
  });

  const filterKey = JSON.stringify(filters);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiGetProducts(filters);

      if (res.ok) {
        setListings(Array.isArray(res.data?.data) ? res.data.data : []);
        if (res.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } else {
        setError(parseApiError(res.data).message);
      }
    } catch {
      setError('Network error. Please check your connection.');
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
        await fetchListings();
        return { success: true, data: res.data?.data };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  const deleteListing = async (productId) => {
    try {
      const res = await apiDeleteProduct(productId);
      if (res.ok) {
        await fetchListings()
        return { success: true };
      }
      return { success: false, ...parseApiError(res.data) };
    } catch {
      return { success: false, message: 'Network error. Please check your connection.' };
    }
  };

  return [
    listings,
    setListings,
    {
      loading,
      error,
      pagination,
      refresh: fetchListings,
      addListing,
      deleteListing,
    },
  ];
}
