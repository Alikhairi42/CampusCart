import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, MapPin, icons } from 'lucide-react';
import { Header, ProductCard, ProductModal, ProductSearch } from '../../components';
import useListings from '../../hooks/useListings';
import { apiGetCategories } from '../../api';
import { CAMPUSES } from '../../constants/campuses';
import { FilterPill, EmptyState, Card } from '../../components/ui';

const resolveIcon = (name) => (typeof name === 'string' && icons[name]) || null;

export default function Marketplace() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const campus = searchParams.get('campus') || 'ALL';
  const categoryId = searchParams.get('categoryId') || 'ALL';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  useEffect(() => {
    let isMounted = true;
    apiGetCategories()
      .then((res) => {
        if (isMounted && res.ok && Array.isArray(res.data?.data?.category)) {
          setCategories(res.data.data.category);
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  const categoriesList = useMemo(() => [
    { id: 'ALL', name: t('categories.all'), icon: LayoutGrid },
    ...categories.map((cat) => ({
      id: String(cat.id),
      name: cat.name,
      icon: resolveIcon(cat.icon),
    })),
  ], [categories, t]);

  const listingFilters = useMemo(() => ({
    campus,
    categoryId,
    search,
    sort,
  }), [campus, categoryId, search, sort]);

  const [listings, , { loading }] = useListings(listingFilters);


  const updateFilter = (updates) => {
    setSearchParams((prev) => ({
      ...Object.fromEntries(prev),
      ...updates,
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-2">
            {t('marketplace.title')}
          </h1>
          <p className="text-slate-500 text-sm sm:text-base">
            {t('marketplace.subtitle')}
          </p>
        </div>

        {/* Product Search & Sort Filter */}
        <ProductSearch
          searchValue={search}
          onSearchChange={(q) => updateFilter({ search: q })}
          filterValue={sort}
          onFilterChange={(s) => updateFilter({ sort: s })}
        />

        {/* Campus Selector */}
        <Card rounded="2xl" padding="sm" className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-indigo-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-slate-900 block leading-tight">
                  {t('campuses.title', 'Campus')}
                </span>
                <span className="text-[11px] text-slate-400">
                  {campus.toUpperCase() === 'ALL'
                    ? t('campuses.allSubtitle', 'Showing listings from all campuses')
                    : `${t('campuses.filterSubtitle', 'Campus')}: ${campus}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
              {CAMPUSES.map((c) => (
                <FilterPill
                  key={c.id}
                  label={t(c.nameKey, c.defaultName)}
                  isSelected={campus.toUpperCase() === c.id.toUpperCase()}
                  onClick={() => updateFilter({ campus: c.id, categoryId: 'ALL' })}
                />
              ))}
            </div>
          </div>
        </Card>

        {/* Categories Bar */}
        <Card rounded="2xl" padding="sm" className="mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
            {categoriesList.map((cat) => (
              <FilterPill
                key={cat.id}
                icon={cat.icon}
                label={cat.name}
                isSelected={String(categoryId).toUpperCase() === String(cat.id).toUpperCase()}
                onClick={() => updateFilter({ categoryId: cat.id })}
              />
            ))}
          </div>
        </Card>

        {/* Listings Grid */}
        {listings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {listings.map((product) => (
              <ProductCard
                key={`${product.type || 'prod'}-${product.id}`}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && listings.length === 0 && <EmptyState />}

        {/* Product Details Modal */}
        <ProductModal
          isOpen={!!selectedProduct}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSelectProduct={setSelectedProduct}
          allProducts={listings}
        />
      </main>
    </div>
  );
}
