import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle, UserPlus, UserCheck, UserX, Phone, MapPin } from 'lucide-react';
import { Header, ProductCard, ProductModal } from '../../components';
import { Avatar, Card, Badge, Button, EmptyState } from '../../components/ui';
import {
  apiGetPublicProfile,
  apiSendFriendRequest,
  apiCancelFriendRequest,
  apiRemoveFriend,
} from '../../api';
import { useAuth } from '../../context';

/**
 * UserProfile (profil_user)
 * Public profile page for any user/seller on CampusCart.
 * Displays user info (avatar, name, campus, bio) and their products for sale.
 */
export default function UserProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();

  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [friendStatus, setFriendStatus] = useState('none'); // 'none' | 'pending' | 'friend'
  const [friendLoading, setFriendLoading] = useState(false);

  useEffect(() => {
    if (profileData) {
      const status = (
        profileData.friendshipStatus ||
        profileData.friendStatus ||
        profileData.status ||
        ''
      ).toUpperCase();

      if (
        status === 'ACCEPTED' ||
        status === 'FRIENDS' ||
        status === 'FRIEND' ||
        profileData.isFriend === true
      ) {
        setFriendStatus('friend');
      } else if (
        status === 'PENDING' ||
        status === 'REQUESTED' ||
        status === 'REQUEST_SENT' ||
        profileData.isPending === true ||
        profileData.hasPendingFriendRequest === true ||
        profileData.isFriendRequestSent === true
      ) {
        setFriendStatus('pending');
      } else if (profileData.isFollowing === true) {
        setFriendStatus('friend');
      } else {
        setFriendStatus('none');
      }
    }
  }, [profileData]);

  // Fetch public profile details from backend
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    if (!id) {
      setError('errors.notFound');
      setLoading(false);
      return;
    }

    apiGetPublicProfile(id)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.data?.data) {
          setProfileData(res.data.data);
        } else {
          setError('errors.notFound');
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setError('errors.profileLoadFailed');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  const sellerObj = useMemo(() => {
    if (!profileData) return null;
    return {
      id: profileData.id || id,
      username: profileData.username,
      firstName: profileData.firstName,
      lastName: profileData.lastName,
      avatarUrl: profileData.avatarUrl || '',
      isOnline: Boolean(profileData.isOnline),
      location: profileData.campus || profileData.location,
      phone: profileData.phone || '',
    };
  }, [profileData, id]);

  // Products directly from this user's profile API response with seller attached
  const userProducts = useMemo(() => {
    if (!profileData?.products || !Array.isArray(profileData.products)) return [];
    return profileData.products.map((product) => ({
      ...product,
      price: typeof product.price === 'number' ? product.price : Number(product.price) || product.price,
      seller: product.seller || sellerObj,
    }));
  }, [profileData?.products, sellerObj]);

  const displayName = profileData
    ? `${profileData.firstName} ${profileData.lastName}`
    : '';



  // Handle Add Friend / Cancel Request / Unfriend action
  const handleToggleFriend = async () => {
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    const targetUserId = profileData?.id || id;
    setFriendLoading(true);

    if (friendStatus === 'none') {
      // 1. None -> Click "Add Friend" -> becomes "Cancel Request" (pending)
      setFriendStatus('pending');
      try {
        await apiSendFriendRequest(targetUserId);
      } catch {
        // Backend logic will be handled by backend developer; keep optimistic state
      } finally {
        setFriendLoading(false);
      }
    } else if (friendStatus === 'pending') {
      // 2. Pending -> Click "Cancel Request" -> reverts to "Add Friend" (none)
      setFriendStatus('none');
      try {
        await apiCancelFriendRequest(targetUserId);
      } catch {
        // Backend logic will be handled by backend developer; keep optimistic state
      } finally {
        setFriendLoading(false);
      }
    } else if (friendStatus === 'friend') {
      // 3. Friend -> Click "Friend" -> unfriend, reverts to "Add Friend" (none)
      setFriendStatus('none');
      try {
        await apiRemoveFriend(targetUserId);
      } catch {
        // Backend logic will be handled by backend developer; keep optimistic state
      } finally {
        setFriendLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Back navigation button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft size={16} className="rtl:rotate-180" />
          <span>{t('common.back')}</span>
        </button>

        {loading && (
          <div className="py-20 flex justify-center items-center text-slate-400">
            <span className="text-sm font-medium">{t('common.loading')}</span>
          </div>
        )}

        {error && !loading && (
          <Card rounded="2xl" padding="lg" className="text-center py-12">
            <p className="text-slate-500 text-sm mb-4">{t(error)}</p>
            <Button variant="primary" onClick={() => navigate('/marketplace')}>
              {t('marketplace.backToMarketplace')}
            </Button>
          </Card>
        )}

        {!loading && !error && profileData && (
          <>
            {/* User Profile Summary Card */}
            <Card rounded="2xl" padding="lg" className="mb-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <div className="relative shrink-0 rounded-full">
                  <Avatar
                    size="2xl"
                    src={profileData.avatarUrl}
                    alt={displayName}
                    isOnline={profileData.isOnline}
                    className="rounded-full shadow-md ring-4 ring-white"
                  />
                </div>

                <div className="flex-1 text-center sm:text-left rtl:sm:text-right">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                          {displayName}
                        </h1>
                        <CheckCircle size={18} className="text-indigo-600 shrink-0" />
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-1.5 text-xs text-slate-500 font-medium">
                        {profileData.username && (
                          <span>@{profileData.username}</span>
                        )}
                        {profileData.phone && (
                          <span className="inline-flex items-center gap-1 text-slate-600 font-medium" dir="ltr">
                            <Phone size={13} className="text-slate-400 shrink-0" />
                            <span>{profileData.phone}</span>
                          </span>
                        )}
                        {profileData.campus && (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <MapPin size={13} className="text-slate-400 shrink-0" />
                            <span>{t(`campuses.${profileData.campus.toLowerCase()}`, profileData.campus)}</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons (only if not viewing self) */}
                    {currentUser?.id !== profileData.id && (
                      <div className="flex flex-wrap items-center justify-center sm:justify-start lg:justify-end gap-2 self-center sm:self-auto">
                        {/* 1. Add Friend / Cancel Request / Friend Button */}
                        <Button
                          variant={
                            friendStatus === 'friend'
                              ? 'secondary'
                              : friendStatus === 'pending'
                              ? 'outline'
                              : 'primary'
                          }
                          size="sm"
                          icon={
                            friendStatus === 'friend' ? (
                              <UserCheck size={15} />
                            ) : friendStatus === 'pending' ? (
                              <UserX size={15} />
                            ) : (
                              <UserPlus size={15} />
                            )
                          }
                          onClick={handleToggleFriend}
                          disabled={friendLoading}
                          className="font-bold cursor-pointer"
                        >
                          {friendStatus === 'friend'
                            ? t('profile.friend')
                            : friendStatus === 'pending'
                            ? t('profile.cancelRequest')
                            : t('profile.addFriend')}
                        </Button>
                      </div>
                    )}
                  </div>

                  {/* Badges / Online Status */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                    {typeof profileData.isOnline === 'boolean' && (
                      <Badge
                        variant={profileData.isOnline ? 'success' : 'neutral'}
                        size="sm"
                        className="py-1 px-2.5"
                      >
                        {profileData.isOnline ? t('profile.online') : t('profile.offline')}
                      </Badge>
                    )}
                  </div>

                  {/* Bio */}
                  {profileData.bio && (
                    <p className="mt-4 text-sm text-slate-600 leading-relaxed max-w-2xl">
                      {profileData.bio}
                    </p>
                  )}
                </div>
              </div>
            </Card>

            {/* Products for Sale Section */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {t('profile.productsOnSale')}
                </h2>
                <span className="text-xs font-bold text-slate-500 bg-slate-200/80 px-2.5 py-0.5 rounded-full">
                  {userProducts.length}
                </span>
              </div>
            </div>

            {/* Products Grid */}
            {userProducts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {userProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message={t('profile.noUserProducts')} />
            )}

            {/* Product Details Modal */}
            <ProductModal
              isOpen={!!selectedProduct}
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
            />
          </>
        )}
      </main>
    </div>
  );
}

