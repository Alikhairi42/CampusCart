import { useState, useEffect, useCallback } from 'react';
import { apiGetProducts, apiCreateProduct, apiDeleteProduct } from '../api/client';

export default function useListings(type = 'ALL') {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch listings from backend
  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiGetProducts(type);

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
        setError(res.data?.error?.message || 'Failed to fetch listings');
      }
    } catch (err) {
      setError(err.message || 'Network error fetching listings');
    } finally {
      setLoading(false);
    }
  }, [type]);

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
      return {
        success: false,
        error: res.data?.error?.message || 'Failed to create listing',
      };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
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
      return {
        success: false,
        error: res.data?.error?.message || 'Failed to delete listing',
      };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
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

// Deprecated fallback to avoid breaking any legacy references
export function saveListings() {
  console.warn('[useListings] saveListings is deprecated. Use backend API instead.');
}
