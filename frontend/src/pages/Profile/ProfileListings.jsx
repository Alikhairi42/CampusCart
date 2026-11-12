import React from 'react';
import { Store, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/product/ProductCard';
import { Button, EmptyState, Card } from '../../components/ui';

export default function ProfileListings({ listings = [], onNewListing, onDeleteListing }) {
  const { t } = useTranslation();

  return (
    <Card>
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

        <Button
          type="button"
          variant="primary"
          size="sm"
          icon={<Plus size={16} />}
          onClick={onNewListing}
        >
          {t('profile.newListing')}
        </Button>
      </div>

      {/* Grid of Listings or Empty State */}
      {listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {listings.map((listing) => (
            <ProductCard
              key={listing.id}
              product={listing}
              onDelete={() => onDeleteListing(listing.id)}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          card={false}
        />
      )}
    </Card>
  );
}
