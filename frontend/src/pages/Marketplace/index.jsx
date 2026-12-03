import React, { useState, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ProductCard, ProductModal } from '../../components';
import { useAuth } from '../../context';
import useListings from '../../hooks/useListings';
import useCategories from '../../hooks/useCategories';
import { EmptyState, Pagination } from '../../components/ui';
import HeroBanner from './HeroBanner';
import MarketplaceFilters from './MarketplaceFilters';

/**
 * Main marketplace page displaying searchable, filterable, paginated product listings.
 */
export default function Marketplace() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const listingsSectionRef = useRef(null);

  const campus = searchParams.get('campus') || 'ALL';
  const categoryId = searchParams.get('categoryId') || 'ALL';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';
  const page = parseInt(searchParams.get('page') || '1', 10) || 1;

  const listingFilters = useMemo(() => ({
    campus,
    categoryId,
    search,
    sort,
    page,
  }), [campus, categoryId, search, sort, page]);

  const [listings, , { loading, pagination }] = useListings(listingFilters);

  const updateFilter = (updates) => {
    setSearchParams((prev) => {
      const current = Object.fromEntries(prev);
      const isFilterChange = 'campus' in updates || 'categoryId' in updates || 'search' in updates || 'sort' in updates;
      return {
        ...current,
        ...(isFilterChange && !('page' in updates) ? { page: '1' } : {}),
        ...updates,
      };
    });
  };

  const handlePageChange = (newPage) => {
    updateFilter({ page: String(newPage) });
    listingsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <HeroBanner isAuthenticated={Boolean(user)} />

      <div
        id="marketplace-listings"
        ref={listingsSectionRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8"
      >
        <div className="mb-8">
          <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-2">
            {t('marketplace.title')}
          </h2>
          <p className="text-slate-500 text-sm sm:text-base">
            {t('marketplace.subtitle')}
          </p>
        </div>

        <MarketplaceFilters
          search={search}
          sort={sort}
          campus={campus}
          categoryId={categoryId}
          categories={categories}
          onUpdateFilter={updateFilter}
        />

        {listings.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {listings.map((product) => (
                <ProductCard key={product.id} product={product} onSelect={setSelectedProduct} />
              ))}
            </div>

            <Pagination
              currentPage={page}
              totalPages={pagination?.totalPages || 1}
              onPageChange={handlePageChange}
            />
          </>
        )}

        {!loading && listings.length === 0 && <EmptyState />}

        <ProductModal
          isOpen={!!selectedProduct}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      </div>
    </div>
  );
}
