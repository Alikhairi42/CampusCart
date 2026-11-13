import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LayoutGrid, MapPin, icons } from 'lucide-react';
import { Header, ProductCard, ProductModal, ProductSearch } from '../../components';
import useListings from '../../hooks/useListings';
import { apiGetCategories } from '../../api';
import { CAMPUSES } from '../../constants/campuses';
import { FilterPill, EmptyState, Card } from '../../components/ui';

// Safely resolve any Lucide icon name sent by the backend (PascalCase, kebab-case, or lowercase)
const resolveIcon = (name) => {
  if (!name || typeof name !== 'string') return null;
  if (icons[name]) return icons[name];
  const pascal = name
    .split(/[-_ ]+/)
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())
    .join('');
  return icons[pascal] || null;
};

export default function Marketplace({ initialType = 'ALL' }) {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Active filters derived directly from URL search parameters (single source of truth)
  const campus = searchParams.get('campus') || 'ALL';
  const categoryId = searchParams.get('categoryId') || searchParams.get('category') || (initialType !== 'ALL' ? initialType : 'ALL');
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || '';

  // Fetch categories from backend database on mount
  useEffect(() => {
    let isMounted = true;
    apiGetCategories()
      .then((res) => {
        if (isMounted && res.ok && Array.isArray(res.data?.data?.category)) {
          setCategories(res.data.data.category);
        }
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  // Format categories list with default 'All' option and dynamic icon resolution
  const categoriesList = useMemo(() => [
    { id: 'ALL', name: t('categories.all', 'All'), icon: LayoutGrid },
    ...categories.map((cat) => ({
      id: String(cat.id),
      name: cat.name ? cat.name.charAt(0).toUpperCase() + cat.name.slice(1) : `Category ${cat.id}`,
      icon: resolveIcon(cat.icon),
    })),
  ], [categories, t]);

  // Filters passed to useListings hook (sent to backend API)
  const listingFilters = useMemo(() => ({
    campus,
    categoryId,
    search,
    sort,
  }), [campus, categoryId, search, sort]);

  const [listings, , { loading }] = useListings(listingFilters);

  // Client-side search and sort (ensures instant responsiveness while backend completes search/sort query params)
  const displayedListings = useMemo(() => {
    let items = listings;

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      items = items.filter((p) =>
        (p.title && p.title.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (sort === 'price_asc') {
      items = [...items].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (sort === 'price_desc') {
      items = [...items].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    return items;
  }, [listings, search, sort]);

  // Unified filter updater function updating URL params
  const updateFilter = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([key, val]) => {
        if (val && String(val).toUpperCase() !== 'ALL' && val !== 'default') {
          next.set(key, val);
        } else {
          next.delete(key);
        }
      });
      next.delete('category'); // Clean up any deprecated param alias
      return next;
    });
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
        {displayedListings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {displayedListings.map((product) => (
              <ProductCard
                key={`${product.type || 'prod'}-${product.id}`}
                product={product}
                onSelect={setSelectedProduct}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && displayedListings.length === 0 && <EmptyState />}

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
