import React from 'react';
import { Store, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/product/ProductCard';

export default function ProfileListings({ listings = [], onNewListing, onDeleteListing }) {
  const { t } = useTranslation();

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xs border border-slate-200">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Store className="text-indigo-600" size={20} />
            <span>{t('profile.myListings')}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {listings.length} {t('profile.itemsListed')}
          </p>
        </div>
        <button
          type="button"
          onClick={onNewListing}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>{t('profile.newListing')}</span>
        </button>
      </div>

      {/* Grid of Listings (empty if none) */}
      {listings.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <ProductCard
              key={listing.id}
              product={listing}
              onDelete={() => onDeleteListing(listing.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
