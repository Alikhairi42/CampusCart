import { useMemo } from 'react';
import { useAuth, parseApiError } from '../../context';
import { api } from '../../api';
import usePublicProfile from './usePublicProfile';

export default function useProfileData({ id, currentUser }) {
  const { updateUserProducts } = useAuth() || {};
  const publicState = usePublicProfile(id, currentUser?.id);

  const myListings = useMemo(
    () => (Array.isArray(currentUser?.products) ? currentUser.products : []),
    [currentUser?.products]
  );

  const handleSaveProduct = async (p) => {
    try {
      const res = await api.post('/products', p);
      const newProd = res?.data;
      if (newProd) updateUserProducts?.((prev) => [newProd, ...prev]);
      return { success: true, data: newProd };
    } catch (err) {
      return parseApiError(err);
    }
  };

  const handleDeleteListing = async (listingId) => {
    if (!listingId) return;
    try {
      await api.delete(`/products/${listingId}`);
      updateUserProducts?.((prev) => prev.filter((item) => item.id !== listingId));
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
