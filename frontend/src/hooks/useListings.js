import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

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
      const { campus, categoryId, search, sort, page } = filters;
      const params = {
        campus: campus || 'ALL',
        categoryId: categoryId || 'ALL',
        ...(search?.trim() && { search: search.trim() }),
        ...(sort && sort !== 'default' && { sort }),
        ...(page && { page }),
      };

      const res = await api.get('/products', { params });
      setListings(Array.isArray(res?.data) ? res.data : []);
      if (res?.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filterKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  return [
    listings,
    setListings,
    {
      loading,
      error,
      pagination,
      refresh: fetchListings,
    },
  ];
}
