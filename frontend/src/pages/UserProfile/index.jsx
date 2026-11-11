import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, MapPin, Store, CheckCircle, Calendar, MessageSquare } from 'lucide-react';
import { Header, ProductCard, ProductModal } from '../../components';
import { Avatar, Card, Badge, Button, EmptyState } from '../../components/ui';
import { apiGetPublicProfile } from '../../api';
import useListings from '../../hooks/useListings';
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

  // Fetch public profile details from backend
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError(null);

    if (!id) {
      setError('User not found');
      setLoading(false);
      return;
    }

    apiGetPublicProfile(id)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.data?.data) {
          setProfileData(res.data.data);
        } else {
          setError('User not found');
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setError('Failed to load profile');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Load products
  const [allListings] = useListings();

  // Filter products by this seller
  const userProducts = allListings.filter((item) => {
    const seller = item.seller || {};
    return String(seller.id) === String(id) || String(item.sellerId) === String(id);
  });

  const displayName = profileData
    ? (profileData.firstName && profileData.lastName
        ? `${profileData.firstName} ${profileData.lastName}`
        : profileData.username || t('profile.defaultName', 'Student'))
    : '';

  // Contact seller in chat
  const handleContact = () => {
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    try {
      const storageKey = `campus_cart_conversations_${currentUser.id}`;
      const existingConv = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const autoMessage = t('checkout.autoMessageSample', 'Hi! I saw your listings on CampusCart.');

      const existingIndex = existingConv.findIndex((c) => c.name === displayName);
      if (existingIndex >= 0) {
        existingConv[existingIndex].messages.push({
          id: Date.now(),
          from: 'me',
          text: autoMessage,
        });
        localStorage.setItem(storageKey, JSON.stringify(existingConv));
      } else {
        const newConv = {
          id: Date.now(),
          name: displayName,
          role: profileData?.campus || 'Student',
          avatarUrl: profileData?.avatarUrl || '',
          unread: 0,
          messages: [
            {
              id: Date.now(),
              from: 'me',
              text: autoMessage,
            },
          ],
        };
        existingConv.unshift(newConv);
        localStorage.setItem(storageKey, JSON.stringify(existingConv));
      }
    } catch {
      // ignore storage errors
    }
    navigate('/messages');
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
          <ArrowLeft size={16} />
          <span>{t('common.back', 'Back')}</span>
        </button>

        {loading && (
          <div className="py-20 flex justify-center items-center text-slate-400">
            <span className="text-sm font-medium">{t('common.loading', 'Loading profile...')}</span>
          </div>
        )}

        {error && !loading && (
          <Card rounded="2xl" padding="lg" className="text-center py-12">
            <p className="text-slate-500 text-sm mb-4">{error}</p>
            <Button variant="primary" onClick={() => navigate('/marketplace')}>
              {t('marketplace.title', 'Back to Marketplace')}
            </Button>
          </Card>
        )}

        {!loading && !error && profileData && (
          <>
            {/* User Profile Summary Card */}
            <Card rounded="2xl" padding="lg" className="mb-8">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                <Avatar
                  size="2xl"
                  src={profileData.avatarUrl}
                  alt={displayName}
                  isOnline={profileData.isOnline}
                  className="shadow-sm"
                />

                <div className="flex-1 text-center sm:text-left rtl:sm:text-right">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center justify-center sm:justify-start gap-2">
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                          {displayName}
                        </h1>
                        <CheckCircle size={18} className="text-indigo-600 shrink-0" />
                      </div>
                      {profileData.username && (
                        <p className="text-xs text-slate-400 font-medium">
                          @{profileData.username}
                        </p>
                      )}
                    </div>

                    {/* Contact Button (only if not viewing self) */}
                    {currentUser?.id !== profileData.id && (
                      <Button
                        variant="primary"
                        size="md"
                        icon={<MessageSquare size={16} />}
                        onClick={handleContact}
                        className="self-center sm:self-auto"
                      >
                        {t('productModal.contactSeller', 'Contact Seller')}
                      </Button>
                    )}
                  </div>

                  {/* Badges / Location / Date */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                    {profileData.campus && (
                      <Badge variant="primary" size="sm" className="flex items-center gap-1.5 py-1 px-2.5">
                        <MapPin size={13} />
                        <span>{profileData.campus}</span>
                      </Badge>
                    )}

                    {profileData.createdAt && (
                      <Badge variant="neutral" size="sm" className="flex items-center gap-1.5 py-1 px-2.5">
                        <Calendar size={13} />
                        <span>
                          {t('profile.memberSince', 'Member since')}{' '}
                          {new Date(profileData.createdAt).toLocaleDateString()}
                        </span>
                      </Badge>
                    )}

                    {typeof profileData.isOnline === 'boolean' && (
                      <Badge
                        variant={profileData.isOnline ? 'success' : 'neutral'}
                        size="sm"
                        className="py-1 px-2.5"
                      >
                        {profileData.isOnline ? t('messages.online', 'Online') : t('messages.offline', 'Offline')}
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
                <Store size={20} className="text-indigo-600" />
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {t('profile.productsOnSale', 'Products for Sale')}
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
                    key={`${product.type}-${product.id}`}
                    product={product}
                    onSelect={(p) => setSelectedProduct(p)}
                  />
                ))}
              </div>
            ) : (
              <EmptyState message={t('profile.noUserProducts', 'This user has no active listings.')} />
            )}

            {/* Product Details Modal */}
            <ProductModal
              isOpen={!!selectedProduct}
              product={selectedProduct}
              onClose={() => setSelectedProduct(null)}
              onSelectProduct={(p) => setSelectedProduct(p)}
              allProducts={allListings}
            />
          </>
        )}
      </main>
    </div>
  );
}

