import React from 'react';
import { Plus, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../../components/product/ProductCard';
import { Button, EmptyState, Card, getIconStyle } from '../../../components/ui';

export default function ProfileListings({
  listings = [],
  onNewListing,
  onDeleteListing,
  onSelectListing,
  readOnly = false,
}) {
  const { t } = useTranslation();

  return (
    <Card>
      <div className="flex items-center justify-between pb-4 border-b border-neutral-100 mb-6">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
            <Store className={getIconStyle('md', 'primary')} />
            <span>{t('profile.products')}</span>
          </h2>
          <p className="text-xs text-neutral-400 mt-1">
            {t('profile.browseProducts')}
          </p>
        </div>

        {!readOnly && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            icon={<Plus className={getIconStyle('sm')} />}
            onClick={onNewListing}
          >
            {t('profile.newListing')}
          </Button>
        )}
      </div>

      {listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {listings.map((listing) => (
            <ProductCard
              key={listing.id}
              product={listing}
              onSelect={onSelectListing ? () => onSelectListing(listing) : undefined}
              onDelete={!readOnly && onDeleteListing ? () => onDeleteListing(listing.id) : undefined}
            />
          ))}
        </div>
      ) : (
        <EmptyState card={false} />
      )}
    </Card>
  );
}