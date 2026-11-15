import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, ImageOff, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Avatar } from '../ui';

export default function ProductCard({ product, onSelect, onDelete }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const seller = product.seller;
  const sellerId = seller?.id;
  const sellerName = seller ? `${seller.firstName} ${seller.lastName}` : '';
  const itemCampus = product.location;

  let lang = 'en';
  if (i18n.language?.startsWith('ar')) {
    lang = 'ar';
  } else if (i18n.language?.startsWith('fr')) {
    lang = 'fr';
  }

  const title = (lang === 'ar' && product.title_ar) || (lang === 'fr' && product.title_fr) || product.title;
  const description = (lang === 'ar' && product.description_ar) || (lang === 'fr' && product.description_fr) || product.description;

  const firstImage = product.images?.[0]?.url;
  const [imageError, setImageError] = useState(false);

  const handleCardClick = () => {
    if (onSelect) {
      onSelect(product);
    }
  };

  return (
    <div
      onClick={() => onSelect?.(product)}
      className="bg-white rounded-3xl overflow-hidden shadow-xs hover:shadow-md border border-slate-200 hover:border-indigo-200 transition-all flex flex-col cursor-pointer group/card"
    >
      {/* First Image Only */}
      <div className="w-full h-44 relative overflow-hidden bg-slate-100 block select-none">
        {firstImage && !imageError ? (
          <img
            src={firstImage}
            alt={title || 'Product'}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover/card:scale-105 transition-all duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <ImageOff size={40} />
          </div>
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

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-slate-100">
          <span className="text-lg font-black text-indigo-600">
            {typeof product.price === 'number' ? `$${product.price.toFixed(2)}` : (product.price || '$0.00')}
          </span>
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
                onDelete(product.id);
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