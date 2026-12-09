import React from 'react';
import { CheckCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, getIconStyle } from '../ui';




export default function SellerBannerCard({ seller, onViewSeller }) {
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={onViewSeller}
      disabled={!seller.id}
      className={`w-full text-left rtl:text-right flex items-center justify-between p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200 ${
        seller.id ? 'hover:bg-primary-100 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-center gap-3">
        <Avatar
          size="lg"
          src={seller.avatarUrl}
          alt={seller.name}
          isOnline={seller.isOnline}
        />

        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-bold text-neutral-900">{seller.name}</h3>
          <CheckCircle className={getIconStyle('xs', 'primary')} />
        </div>
      </div>

      {seller.id && (
        <span className="text-xs font-bold text-primary-600">
          {t('productModal.viewProfile')}
        </span>
      )}
    </button>
  );
}
