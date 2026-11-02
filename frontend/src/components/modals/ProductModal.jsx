import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X, MessageSquare, CheckCircle, MapPin, Store, ChevronLeft, ChevronRight
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';

export default function ProductModal({ isOpen, product, onClose, onSelectProduct, allProducts = [] }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Reset active photo on product change
  useEffect(() => {
    if (!product) return;
    setActiveImageIndex(0);
  }, [product]);

  // Handle escape key and lock body scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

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
      : product.seller?.name || product.seller?.username || 'Campus Student',
    role: product.seller?.campus || product.seller?.role || 'Verified Student',
    avatar: product.seller?.avatarUrl || product.seller?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
    hearts: 0,
    sales: 0,
    response: '< 30 min',
    location: product.location || product.seller?.campus || 'Campus Central',
  };

  // Determine seller for this product from product data or fallback
  const seller = product.sellerInfo || product.seller || defaultSeller;

  // Find other items listed by this seller or related products
  const sellerItems = allProducts.filter((p) => {
    if (p.id === product.id) return false;
    if (product.seller?.id && p.seller?.id) {
      return p.seller.id === product.seller.id;
    }
    return p.type === product.type;
  });

  const defaultImg = 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop';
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
  if (images.length === 0) {
    images = [defaultImg];
  }

  const handlePrevImage = (e) => {
    e?.stopPropagation();
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextImage = (e) => {
    e?.stopPropagation();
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
      const userKey = user.id || user._id || user.email;
      const storageKey = `campus_cart_conversations_${userKey}`;
      const existingConv = JSON.parse(localStorage.getItem(storageKey) || '[]');
      const autoMessage = `Salam! I am interested in buying "${product.title}" (${product.price}). Can we meet on campus?`;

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
          avatar: seller.avatar,
          unread: 0,
          online: true,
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
      // ignore
    }

    onClose();
    navigate('/messages');
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const sellerFirstName = seller?.name?.split(' ')[0] || 'Seller';

  return (
    <div
      role="button"
      tabIndex={0}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200"
      onClick={handleBackdropClick}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        className="bg-white w-full max-w-3xl rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl relative my-auto border border-slate-100 max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rtl:right-auto rtl:left-4 z-10 p-2 text-slate-400 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"
          title={t('common.close')}
        >
          <X size={18} />
        </button>

        {/* Scrollable Modal Content */}
        <div className="overflow-y-auto pr-1 -mr-1 space-y-6">

          {/* 1. Seller Information Card (Mol dak product) */}
          <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80">
            <div className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={seller.avatar}
                  alt={seller.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-xs"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-slate-900">{seller.name}</h3>
                  <CheckCircle size={14} className="text-indigo-600 shrink-0" title={t('productModal.verifiedStudent')} />
                </div>
                <p className="text-xs text-slate-500">{seller.role}</p>
              </div>
            </div>
          </div>

          {/* 2. Main Product Details (Image + Info + Action Buttons) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Product Images with Carousel & Navigation */}
            <div className="flex flex-col gap-3">
              <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 relative group select-none">
                <img
                  src={images[activeImageIndex] || images[0]}
                  alt={product.title}
                  className="w-full h-full object-cover transition-all duration-200"
                />
                <span className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg uppercase tracking-wider z-10 pointer-events-none">
                  {product.type === 'SERVICE' ? t('marketplace.services') : t('marketplace.items')}
                </span>

                {images.length > 1 && (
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
                      onClick={() => setActiveImageIndex(idx)}
                      className={`w-14 h-14 rounded-xl overflow-hidden border-2 transition-all shrink-0 cursor-pointer ${
                        idx === activeImageIndex
                          ? 'border-indigo-600 ring-2 ring-indigo-400 scale-105 shadow-xs'
                          : 'border-slate-200 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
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

              {/* Campus Meetup Note */}
              <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100 flex items-center gap-2.5 text-xs text-indigo-900 font-medium">
                <MapPin size={16} className="text-indigo-600 shrink-0" />
                <span>{seller.location}</span>
              </div>

              {/* Button: Send Message */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleContact}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
                >
                  <MessageSquare size={16} />
                  <span>{t('productModal.contactSeller')}</span>
                </button>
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
                {sellerItems.map((item) => (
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
                    <div className="w-full h-24 rounded-xl overflow-hidden mb-2 bg-slate-200">
                      <img
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h5 className="text-xs font-bold text-slate-800 truncate mb-1 group-hover:text-indigo-600 transition-colors">
                      {getItemTitle(item)}
                    </h5>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-xs font-black text-indigo-600">{item.price}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

