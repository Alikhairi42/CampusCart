import { useState, useEffect, useMemo } from 'react';
import { apiGetPublicProfile } from '../../api';

/**
 * Fetches a public user profile by ID and normalizes its listings with seller metadata.
 */
export default function usePublicProfile(id, currentUserId) {
  const [publicProfile, setPublicProfile] = useState(null);
  const [publicLoading, setPublicLoading] = useState(false);
  const [publicError, setPublicError] = useState(null);

  useEffect(() => {
    if (!id || (currentUserId && String(currentUserId) === String(id))) {
      setPublicProfile(null);
      setPublicError(null);
      setPublicLoading(false);
      return;
    }

    let isMounted = true;
    setPublicLoading(true);
    setPublicError(null);

    apiGetPublicProfile(id)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.data?.data) setPublicProfile(res.data.data);
        else setPublicError(res.data?.error?.message || res.data?.message || 'errors.userNotFound');
      })
      .catch(() => {
        if (isMounted) setPublicError('errors.profileLoadFailed');
      })
      .finally(() => {
        if (isMounted) setPublicLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, currentUserId]);

  const publicProducts = useMemo(() => {
    if (!publicProfile?.products || !Array.isArray(publicProfile.products)) return [];
    const sellerObj = {
      id: publicProfile.id || id,
      username: publicProfile.username,
      firstName: publicProfile.firstName,
      lastName: publicProfile.lastName,
      avatarUrl: publicProfile.avatarUrl || '',
      isOnline: Boolean(publicProfile.isOnline),
      location: publicProfile.campus || publicProfile.location,
    };
    return publicProfile.products.map((product) => ({
      ...product,
      price: typeof product.price === 'number' ? product.price : Number(product.price) || product.price,
      seller: product.seller || sellerObj,
    }));
  }, [publicProfile, id]);

  return { publicProfile, publicLoading, publicError, publicProducts };
}
