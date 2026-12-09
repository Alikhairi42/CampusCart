import React, { useState } from 'react';
import { Trash2, ImageOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, getIconStyle } from '../ui';

export default function ProductCard({ product, onSelect, onDelete }) {
  const { t } = useTranslation();
  const [imageError, setImageError] = useState(false);

  const firstImage = product.images?.[0]?.url;
  const priceText =
    typeof product.price === 'number'
      ? `$${product.price.toFixed(2)}`
      : product.price || '$0.00';

  const cardBody = (
    <>
      <div className="w-full h-44 relative overflow-hidden bg-neutral-100 block select-none">
        {firstImage && !imageError ? (
          <img
            src={firstImage}
            alt={product.title || t('common.item')}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover/card:scale-105 transition-all duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-neutral-300">
            <ImageOff className={getIconStyle('xl')} />
          </div>
        )}
      </div>

      <div className={`p-5 ${onDelete ? 'pb-3' : ''} flex flex-col flex-grow w-full`}>
        <div className="flex-grow flex flex-col">
          <h3 className="text-base font-bold text-neutral-900 leading-tight mb-1.5 line-clamp-1 group-hover/card:text-primary-600 transition-colors">
            {product.title}
          </h3>
          <p className="text-xs text-neutral-500 leading-relaxed line-clamp-2 mb-3 flex-grow">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-auto pt-3 border-t border-neutral-100">
          <span className="text-lg font-black text-primary-600">{priceText}</span>
        </div>
      </div>
    </>
  );

  return (
    <article className="bg-white rounded-3xl overflow-hidden shadow-xs hover:shadow-md border border-neutral-200 hover:border-primary-200 transition-all flex flex-col group/card">
      {onSelect ? (
        <button
          type="button"
          onClick={() => onSelect(product)}
          className={`w-full text-left rtl:text-right flex flex-col flex-grow cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 focus-visible:ring-inset ${
            onDelete ? 'rounded-t-3xl' : 'rounded-3xl'
          }`}
        >
          {cardBody}
        </button>
      ) : (
        <div className="flex flex-col flex-grow">{cardBody}</div>
      )}

      {onDelete && (
        <div className="px-5 pb-5 pt-3 border-t border-neutral-100">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            fullWidth
            icon={<Trash2 className={getIconStyle('xs')} />}
            onClick={() => onDelete(product.id)}
            className="text-neutral-500 hover:text-danger-600 hover:bg-danger-50"
          >
            {t('profile.delete')}
          </Button>
        </div>
      )}
    </article>
  );
}
