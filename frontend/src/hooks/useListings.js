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
        const responseData = res.data?.data;
        if (Array.isArray(responseData)) {
          setListings(responseData);
          const meta = res.data?.pagination;
          if (meta && typeof meta.totalPages === 'number') {
            setPagination({
              page: Number(meta.page || filters.page || 1),
              totalPages: Number(meta.totalPages),
              total: Number(meta.total ?? responseData.length),
              limit: Number(meta.limit || 12),
            });
          } else {
            const curPage = Number(filters.page || 1);
            const itemsCount = responseData.length;
            setPagination((prev) => ({
              page: curPage,
              totalPages: Math.max(prev.totalPages || 1, curPage + (itemsCount > 0 ? 1 : 0)),
              total: itemsCount,
              limit: 12,
            }));
          }
        } else if (responseData && Array.isArray(responseData.products)) {
          setListings(responseData.products);
          const meta = responseData.pagination || res.data?.pagination || {};
          setPagination({
            page: Number(meta.page || filters.page || 1),
            totalPages: Number(meta.totalPages || 1),
            total: Number(meta.total ?? responseData.products.length),
            limit: Number(meta.limit || 12),
          });
        } else {
          setListings([]);
        }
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
        await fetchListings();
        return { success: true, data: res.data?.data };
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
      pagination,
      refresh: fetchListings,
      addListing,
      deleteListing,
    },
  ];
}
