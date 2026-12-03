import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Modal, Button } from '../ui';
import SellerBannerCard from './SellerBannerCard';
import ProductImageGallery from './ProductImageGallery';

/**
 * Product details modal showing seller info, image gallery, and listing details.
 */
export default function ProductModal({ isOpen, product, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (!isOpen || !product) return null;

  const rawSeller = product.seller;
  const seller = {
    id: rawSeller?.id,
    name: rawSeller?.username || t('profile.defaultName'),
    avatarUrl: rawSeller?.avatarUrl || '',
    isOnline: Boolean(rawSeller?.isOnline),
    location: product.location,
  };

  const images = product.images?.map((img) => img.url).filter(Boolean) || [];

  const handleViewSeller = () => {
    if (!seller.id) return;
    onClose();
    navigate(`/profile/${seller.id}`);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl" className="max-h-[90vh] overflow-y-auto">
      <div className="space-y-6">
        <SellerBannerCard seller={seller} onViewSeller={handleViewSeller} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <ProductImageGallery images={images} title={product.title} resetKey={product} />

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

            {seller.location && (
              <div className="p-3 bg-indigo-50/60 rounded-xl flex items-center gap-2 text-xs text-indigo-900 font-medium">
                <MapPin size={16} className="text-indigo-600 shrink-0" />
                <span>{t(`campuses.${seller.location.toLowerCase()}`)}</span>
              </div>
            )}

            {seller.id && (
              <Button type="button" variant="primary" size="lg" fullWidth onClick={handleViewSeller}>
                {t('productModal.viewProfile')}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
