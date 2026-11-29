
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, MapPin, ImageOff, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Modal, Avatar, Button } from '../ui';

export default function ProductModal({ isOpen, product, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeImg, setActiveImg] = useState(0);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setActiveImg(0);
    setImgError(false);
  }, [product]);

  if (!isOpen || !product) return null;

  const rawSeller = product.seller;

  const seller = {
    id: rawSeller?.id,
    name: rawSeller?.username || t('profile.defaultName'),
    avatarUrl: rawSeller?.avatarUrl || '',
    isOnline: Boolean(rawSeller?.isOnline),
    location: product.location,
    phone: rawSeller?.phone || product.phone || '',
  };

  const images = product.images?.map((img) => img.url).filter(Boolean) || [];
  
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      className="max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-6">

        {/* 1. Seller information */}
        <div
          onClick={() => {
            if (seller.id) {
              onClose();
              navigate(`/profile/${seller.id}`);
            }
          }}
          className={`flex items-center justify-between p-3.5 bg-slate-50 rounded-2xl border border-slate-200 ${
            seller.id ? 'hover:bg-indigo-100 cursor-pointer' : ''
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
                <h3 className="text-sm font-bold text-slate-900">
                  {seller.name}
                </h3>

                <CheckCircle
                  size={14}
                  className="text-indigo-600"
                />
              </div>

              {seller.phone && (
                <div className="flex items-center gap-1 text-xs text-slate-500 font-medium mt-0.5">
                  <Phone size={12} className="text-slate-400 shrink-0" />
                  <span dir="ltr">{seller.phone}</span>
                </div>
              )}
            </div>
          </div>

          {seller.id && (
            <span className="text-xs font-bold text-indigo-600">
              {t('productModal.viewProfile')}
            </span>
          )}
        </div>

        {/* 2. Product details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">

          {/* Product images */}
          <div className="flex flex-col gap-3">
            <div className="w-full aspect-square sm:aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 flex items-center justify-center">
              {images.length > 0 && !imgError ? (
                <img
                  src={images[activeImg]}
                  alt={product.title}
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <ImageOff
                  size={48}
                  className="text-slate-300"
                />
              )}
            </div>

            {/* Image thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      setActiveImg(idx);
                    }}
                    className={`w-14 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                      idx === activeImg
                        ? 'border-indigo-600'
                        : 'border-transparent'
                    }`}
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product information */}
          <div className="flex flex-col h-full justify-between space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
                {product.title}
              </h2>

              <div className="text-2xl font-black text-indigo-600 mb-3">
                {typeof product.price === 'number'
                  ? `$${product.price.toFixed(2)}`
                  : product.price}
              </div>

              <p className="text-sm text-slate-600 line-clamp-4">
                {product.description}
              </p>
            </div>

            {/* Seller location */}
            {seller.location && (
              <div className="p-3 bg-indigo-50/60 rounded-xl flex items-center gap-2 text-xs text-indigo-900 font-medium">
                <MapPin
                  size={16}
                  className="text-indigo-600 shrink-0"
                />

                <span>{t(`campuses.${seller.location.toLowerCase()}`)}</span>
              </div>
            )}

            {/* Seller phone */}
            {seller.phone && (
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <Phone size={15} className="text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700">{t('auth.phone', 'Phone')}:</span>
                <span dir="ltr">{seller.phone}</span>
              </div>
            )}

            {/* View Seller Profile button */}
            {seller.id && (
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => {
                  onClose();
                  navigate(`/profile/${seller.id}`);
                }}
              >
                {t('productModal.viewProfile')}
              </Button>
            )}
          </div>

        </div>
      </div>
    </Modal>
  );
}
