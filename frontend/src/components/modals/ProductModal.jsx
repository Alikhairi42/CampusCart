import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare, CheckCircle, MapPin, Store, ChevronLeft, ChevronRight, ImageOff
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { Modal, Avatar, Button, Badge } from '../ui';

export default function ProductModal({ isOpen, product, onClose, onSelectProduct, allProducts = [] }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  // Reset active photo on product change
  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
    setImageError(false);
  }, [product]);

  if (!isOpen || !product) return null;

  // Default fallback seller info when product has no seller attached
  let lang = 'en';
  if (i18n.language?.startsWith('ar')) {
    lang = 'ar';
  } else if (i18n.language?.startsWith('fr')) {
    lang = 'fr';
  }

  const productTitle = (lang === 'ar' && product.title_ar) || (lang === 'fr' && product.title_fr) || product.title;
  const productDescription = (lang === 'ar' && product.description_ar) || (lang === 'fr' && product.description_fr) || product.description;

  const getItemTitle = (item) => (lang === 'ar' && item.title_ar) || (lang === 'fr' && item.title_fr) || item.title;

  const defaultSeller = {
    name: product.seller?.firstName && product.seller?.lastName
      ? `${product.seller.firstName} ${product.seller.lastName}`
      : product.seller?.name || product.seller?.username || t('profile.defaultName'),
    role: product.seller?.campus || t('productModal.verifiedStudent'),
    // avatarUrl: "" means use icon fallback per contract; never use an external placeholder URL
    avatarUrl: product.seller?.avatarUrl || '',
    isOnline: product.seller?.isOnline ?? false,
    location: product.location || product.seller?.campus || null,
  };

  // Determine seller for this product from product data or fallback
  const seller = {
    ...defaultSeller,
    ...(product.sellerInfo || product.seller || {}),
    // Always re-resolve these from the normalized defaultSeller to prevent raw API shape leaking in
    name: defaultSeller.name,
    role: defaultSeller.role,
    avatarUrl: defaultSeller.avatarUrl,
    isOnline: defaultSeller.isOnline,
    location: defaultSeller.location,
  };

  // Find other items listed by this seller or related products
  const sellerItems = allProducts.filter((p) => {
    if (p.id === product.id) return false;
    if (product.seller?.id && p.seller?.id) {
      return p.seller.id === product.seller.id;
    }
    return p.type === product.type;
  });

  let images = [];
  if (Array.isArray(product?.images) && product.images.length > 0) {
    images = product.images
      .map((img) => (typeof img === 'string' ? img : img?.url))
      .filter(Boolean);
  }
  if (images.length === 0 && product?.primaryImage) {
    images = [product.primaryImage];
  }
  if (images.length === 0 && product?.image) {
    images = [product.image];
  }

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    setImageError(false);
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = (e) => {
    e?.stopPropagation();
    setImageError(false);
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  // Contact seller in chat
  const handleContact = () => {
    if (!user) {
      onClose();
      navigate('/signin');
      return;
    }

    try {
      const storageKey = `campus_cart_conversations_${user.id}`;
      const existingConv = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const autoMessage = t('checkout.autoMessageSample');

      const existingIndex = existingConv.findIndex((c) => c.name === seller.name);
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
          name: seller.name,
          avatarUrl: seller.avatarUrl || '',
          unread: 0,
          // Use the real online status from the API if available
          online: seller.isOnline ?? false,
          messages: [
            {
              id: 1,
              from: 'me',
              text: autoMessage,
            },
          ],
        };
        localStorage.setItem(storageKey, JSON.stringify([newConv, ...existingConv]));
      }
    } catch {
      // ignore storage errors
    }

    onClose();
    navigate('/messages');
  };

  const sellerId = product.seller?.id || product.sellerId || product.seller_id || product.sellerInfo?.id;

  const handleViewSellerProfile = (e) => {
    e?.stopPropagation();
    if (sellerId) {
      onClose();
      navigate(`/profile/${sellerId}`);
    }
  };

  const sellerFirstName = seller?.name?.split(' ')[0] || t('profile.defaultName');

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      className="max-h-[90vh] overflow-y-auto"
    >
      {/* Scrollable Modal Content */}
      <div className="overflow-y-auto pr-1 -mr-1 space-y-6">

          {/* 1. Seller Information Card (Mol dak product) */}
          <div
            role={sellerId ? "button" : undefined}
            tabIndex={sellerId ? 0 : undefined}
            onClick={handleViewSellerProfile}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleViewSellerProfile(e);
              }
            }}
            className={`flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 transition-all ${
              sellerId ? 'hover:bg-indigo-50/50 hover:border-indigo-300 cursor-pointer group' : ''
            }`}
          >
            <div className="flex items-center gap-3">
              <Avatar
                size="lg"
                src={seller.avatarUrl}
                alt={seller.name}
                isOnline={seller.isOnline}
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className={`text-sm font-bold text-slate-900 ${sellerId ? 'group-hover:text-indigo-600' : ''} transition-colors`}>
                    {seller.name}
                  </h3>
                  <CheckCircle size={14} className="text-indigo-600 shrink-0" title={t('productModal.verifiedStudent')} />
                </div>
                <p className="text-xs text-slate-500">{seller.role}</p>
              </div>
            </div>

            {sellerId && (
              <div className="flex items-center gap-1 text-xs font-bold text-indigo-600 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-transform">
                <span>{t('productModal.viewProfile', 'View Profile')}</span>
                <ChevronRight size={14} className="rtl:rotate-180" />
              </div>
            )}
          </div>

          {/* 2. Main Product Details (Image + Info + Action Buttons) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Product Images with Carousel & Navigation */}
            <div className="flex flex-col gap-3">
              <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative group select-none">
                {images.length > 0 && !imageError ? (
                  <img
                    src={images[activeImageIndex] || images[0]}
                    alt={product.title}
                    onError={() => setImageError(true)}
                    className="w-full h-full object-cover transition-all duration-200"
                  />
                ) : (
                  /* No product image from backend or error loading image — render a neutral icon tile */
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                    <ImageOff size={48} />
                  </div>
                )}
                <Badge
                  variant="dark"
                  className="absolute top-3 left-3 rtl:left-auto rtl:right-3 z-10 pointer-events-none"
                >
                  {product.type === 'SERVICE' ? t('marketplace.services') : t('marketplace.items')}
                </Badge>

                {images.length > 1 && !imageError && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white/90 hover:bg-white text-slate-800 rounded-full flex items-center justify-center shadow-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                      title="Previous photo"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 bg-white/90 hover:bg-white text-slate-800 rounded-full flex items-center justify-center shadow-lg backdrop-blur-xs transition-transform hover:scale-105 active:scale-95 cursor-pointer"
                      title="Next photo"
                    >
                      <ChevronRight size={20} />
                    </button>

                    {/* Pill with count */}
                    <div className="absolute bottom-3 right-3 z-10 bg-black/60 backdrop-blur-xs text-white text-xs font-bold px-2.5 py-1 rounded-lg pointer-events-none">
                      {activeImageIndex + 1} / {images.length}
                    </div>
                  </>
                )}
              </div>

              {/* Thumbnails row if multiple images */}
              {images.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                  {images.map((img, idx) => (
                    <button
                      key={`thumb-${idx}-${img}`}
                      type="button"
                      onClick={() => {
                        setImageError(false);
                        setActiveImageIndex(idx);
                      }}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        idx === activeImageIndex
                          ? 'border-indigo-600 ring-2 ring-indigo-400 scale-105 shadow-xs'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt={`Thumbnail ${idx + 1}`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info & Actions */}
            <div className="flex flex-col h-full justify-between space-y-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug mb-2">
                  {productTitle}
                </h2>
                <div className="text-2xl sm:text-3xl font-black text-indigo-600 mb-3">
                  {typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : product.price}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-4">
                  {productDescription}
                </p>
              </div>

              {/* Campus Meetup Note — only show when location data is available from backend */}
              {seller.location && (
                <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-center gap-2.5 text-xs text-indigo-900 font-medium">
                  <MapPin size={16} className="text-indigo-600 shrink-0" />
                  <span>{seller.location}</span>
                </div>
              )}

              {/* Button: Send Message */}
              <div className="pt-2">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  fullWidth
                  icon={<MessageSquare size={16} />}
                  onClick={handleContact}
                >
                  {t('productModal.contactSeller')}
                </Button>
              </div>
            </div>
          </div>

          {/* 3. Horizontal Carousel: More Items From This Seller (Scroll to right) */}
          {sellerItems.length > 0 && (
            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Store size={16} className="text-indigo-600" />
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                    {t('productModal.moreFromSeller')} ({sellerFirstName})
                  </h4>
                </div>
                <span className="text-[11px] text-slate-400 font-semibold hidden sm:inline">
                  {t('productModal.scrollTip')}
                </span>
              </div>

              {/* Horizontal scrollable row */}
              <div className="flex gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin">
                {sellerItems.map((item) => {
                  // Resolve the first available image from backend shape
                  const itemImages = Array.isArray(item.images) && item.images.length > 0
                    ? item.images.map((img) => (typeof img === 'string' ? img : img?.url)).filter(Boolean)
                    : item.primaryImage ? [item.primaryImage] : [];
                  const itemThumb = itemImages[0] || null;

                  return (
                    <div
                      key={`${item.type || 'p'}-${item.id}`}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectProduct && onSelectProduct(item)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          onSelectProduct && onSelectProduct(item);
                        }
                      }}
                      className="w-36 sm:w-44 shrink-0 bg-slate-50 hover:bg-indigo-50/40 p-2.5 rounded-2xl border border-slate-200/80 hover:border-indigo-300 transition-all cursor-pointer group flex flex-col"
                    >
                      <div className="w-full h-24 rounded-xl overflow-hidden mb-2 bg-slate-200 flex items-center justify-center">
                        {itemThumb ? (
                          <img
                            src={itemThumb}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <ImageOff size={24} className="text-slate-300" />
                        )}
                      </div>
                      <h5 className="text-xs font-bold text-slate-800 truncate mb-1 group-hover:text-indigo-600 transition-colors">
                        {getItemTitle(item)}
                      </h5>
                      <div className="mt-auto flex items-center justify-between">
                        <span className="text-xs font-black text-indigo-600">
                          {typeof item.price === 'number' ? `$${item.price.toFixed(2)}` : item.price}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
    </Modal>
  );
}

