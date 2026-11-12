import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Trash2, ImageOff, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Avatar } from '../ui';

export default function ProductCard({ product, onSelect, onQuickView, onDelete }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const selectHandler = onSelect || onQuickView;

  const seller = product.seller || product.sellerInfo;
  const sellerId = seller?.id || product.sellerId || product.seller_id;
  const sellerName = seller ? `${seller.firstName} ${seller.lastName}` : '';
  const itemCampus = product.location || seller?.campus;

  let lang = 'en';
  if (i18n.language?.startsWith('ar')) {
    lang = 'ar';
  } else if (i18n.language?.startsWith('fr')) {
    lang = 'fr';
  }

  const title = (lang === 'ar' && product.title_ar) || (lang === 'fr' && product.title_fr) || product.title;
  const description = (lang === 'ar' && product.description_ar) || (lang === 'fr' && product.description_fr) || product.description;

  // Resolve images strictly from backend data — no external placeholder URLs
  let images = [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    images = product.images
      .map((img) => (typeof img === 'string' ? img : img?.url))
      .filter(Boolean);
  }
  if (images.length === 0 && product.primaryImage) {
    images = [product.primaryImage];
  }
  if (images.length === 0 && product.image) {
    images = [product.image];
  }
  // If still empty, images stays [] — the UI will render a neutral icon tile

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const handlePrev = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setImageError(false);
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setImageError(false);
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleCardClick = (e) => {
    if (selectHandler) {
      e?.preventDefault();
      selectHandler(product);
    }
  };

  const currentImg = images[currentImageIndex] || images[0];

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleCardClick(e);
        }
      }}
      className="bg-white rounded-3xl overflow-hidden shadow-xs hover:shadow-md border border-slate-200 hover:border-indigo-200 transition-all flex flex-col cursor-pointer group/card"
    >
      <div className="w-full h-44 relative overflow-hidden bg-slate-100 block group select-none">
        {currentImg && !imageError ? (
          <img
            src={currentImg}
            alt={title || 'Product'}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover/card:scale-105 transition-all duration-300"
          />
        ) : (
          /* No image from backend or error loading image — render a neutral icon tile */
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ImageOff size={40} />
          </div>
        )}

        {images.length > 1 && !imageError && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white/90 hover:bg-white text-slate-800 rounded-full flex items-center justify-center shadow-md backdrop-blur-xs transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
              title="Previous photo"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white/90 hover:bg-white text-slate-800 rounded-full flex items-center justify-center shadow-md backdrop-blur-xs transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
              title="Next photo"
            >
              <ChevronRight size={16} />
            </button>

            {/* Dots Indicator */}
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1 bg-black/40 backdrop-blur-xs px-2 py-0.5 rounded-full pointer-events-none">
              {images.map((imgSrc, idx) => (
                <span
                  key={`dot-${idx}-${imgSrc}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === currentImageIndex ? 'bg-white w-3' : 'bg-white/60 w-1.5'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex-grow flex flex-col">
          <h3 className="text-base font-bold text-slate-900 leading-tight mb-1.5 line-clamp-1 group-hover/card:text-indigo-600 transition-colors">
            {title}
          </h3>
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-3 flex-grow">
            {description}
          </p>
        </div>

        {sellerName && (
          <div
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation();
              if (sellerId) {
                navigate(`/profile/${sellerId}`);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
                if (sellerId) {
                  navigate(`/profile/${sellerId}`);
                }
              }
            }}
            className="flex items-center gap-1.5 mb-2.5 text-xs text-slate-500 hover:text-indigo-600 transition-colors w-fit cursor-pointer group/seller"
            title={sellerName}
          >
            <Avatar size="xs" src={seller.avatarUrl} alt={sellerName} />
            <span className="font-semibold truncate max-w-[150px] group-hover/seller:text-indigo-600 transition-colors">
              {sellerName}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
          <span className="text-lg font-black text-indigo-600">
            {typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : (product.price || '$0.00')}
          </span>
          {itemCampus && (
            <span className="flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md">
              <MapPin size={11} className="text-indigo-600 shrink-0" />
              <span>{itemCampus}</span>
            </span>
          )}
        </div>

        {onDelete && (
          <div className="mt-3 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              fullWidth
              icon={<Trash2 size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(product);
              }}
              className="text-slate-500 hover:text-rose-600 hover:bg-rose-50"
            >
              {t('profile.delete')}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
