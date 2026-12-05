import { useState, useEffect } from 'react';
import { parseApiError } from '../../context';
import { buildProductFormData } from '../../utils/productForm';
import { api } from '../../api';
import usePublicProfile from './usePublicProfile';

export default function useProfileData({ id, currentUser }) {
  const [myListings, setMyListings] = useState(() => currentUser?.products || []);

  const publicState = usePublicProfile(id, currentUser?.id);

  useEffect(() => {
    if (currentUser?.products) setMyListings(currentUser.products);
  }, [currentUser?.products]);

  const handleSaveProduct = async (p) => {
    const payload = typeof FormData !== 'undefined' && p instanceof FormData ? p : buildProductFormData(p);
    try {
      const res = await api.post('/products', payload);
      const newProd = res?.data;
      if (newProd) setMyListings((prev) => [newProd, ...prev]);
      return { success: true, data: newProd };
    } catch (err) {
      return parseApiError(err);
    }
  };

  const handleDeleteListing = async (itemOrId) => {
    const listingId = itemOrId?.id || itemOrId;
    if (!listingId) return;
    try {
      await api.delete(`/products/${listingId}`);
      setMyListings((prev) => prev.filter((item) => item.id !== listingId));
    } catch {
      // network error
    }
  };

  return {
    myListings,
    ...publicState,
    handleSaveProduct,
    handleDeleteListing,
  };
}
