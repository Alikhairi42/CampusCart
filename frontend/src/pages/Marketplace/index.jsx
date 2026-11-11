import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import * as LucideIcons from 'lucide-react';
import { LayoutGrid, MapPin } from 'lucide-react';
import { Header, ProductCard, ProductModal, ProductSearchSort } from '../../components';
import useListings from '../../hooks/useListings';
import { apiGetCategories } from '../../api';
import { CATEGORIES } from '../../constants/categories';
import { CAMPUSES } from '../../constants/campuses';
import { FilterPill, EmptyState, Card } from '../../components/ui';

// Unified Marketplace Component
// Allows filtering by Campus (Rabat, Khouribga, Tetouan, Benguerir) + Categories
export default function Marketplace({ initialType = 'ALL' }) {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dbCategories, setDbCategories] = useState([]);

  useEffect(() => {
    let isMounted = true;
    apiGetCategories()
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && Array.isArray(res.data?.data?.category)) {
          setDbCategories(res.data.data.category);
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, []);

  const categoriesList = useMemo(() => {
    const list = [
      {
        id: 'ALL',
        name: t('categories.all', 'All'),
        slug: 'ALL',
        icon: LayoutGrid,
      },
    ];

    const source = dbCategories.length > 0 ? dbCategories : CATEGORIES.filter((c) => c.id !== 'ALL');

    source.forEach((cat) => {
      const rawName = cat.name || cat.defaultName || '';
      // Only resolve icon if backend sends a valid icon string, otherwise null (no icon)
      let Icon = null;
      if (cat.icon && typeof cat.icon === 'string' && LucideIcons[cat.icon]) {
        Icon = LucideIcons[cat.icon];
      }

      list.push({
        id: cat.id,
        name: rawName ? rawName.charAt(0).toUpperCase() + rawName.slice(1) : `Category ${cat.id}`,
        slug: cat.slug,
        icon: Icon,
      });
    });

    return list;
  }, [dbCategories, t]);

  const campusParam = searchParams.get('campus');
  const initialCampus = campusParam
    ? (CAMPUSES.find((c) => c.id.toLowerCase() === campusParam.toLowerCase())?.id || 'ALL')
    : 'ALL';
  const catParam = searchParams.get('categoryId') || searchParams.get('category');
  const initialCategory = catParam
    ? (catParam.toLowerCase() === 'all'
      ? 'ALL'
      : (CATEGORIES.find(
        (c) =>
          String(c.id) === String(catParam) ||
          c.key === catParam ||
          c.slug.toLowerCase() === catParam.toLowerCase()
      )?.id || 'ALL'))
    : 'ALL';

  const [selectedCampus, setSelectedCampus] = useState(initialCampus);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const searchParam = searchParams.get('search') || '';
  const sortParam = searchParams.get('sort') || 'default';

  // Memoize filters sent to API (backend query params)
  const listingFilters = useMemo(() => ({
    campus: selectedCampus,
    category: selectedCategory,
    categoryId: selectedCategory,
    search: searchParam,
    sort: sortParam,
  }), [selectedCampus, selectedCategory, searchParam, sortParam]);

  // Fetch listings from backend
  const [listings, , { loading }] = useListings(listingFilters);

  useEffect(() => {
    if (!searchParams.get('campus')) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set('campus', 'ALL');
      setSearchParams(nextParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    const urlCampus = searchParams.get('campus');
    if (urlCampus && CAMPUSES.some((c) => c.id.toUpperCase() === urlCampus.toUpperCase())) {
      const match = CAMPUSES.find((c) => c.id.toUpperCase() === urlCampus.toUpperCase());
      setSelectedCampus(match.id);
    } else if (!urlCampus) {
      setSelectedCampus('ALL');
    }

    const urlCategory = searchParams.get('categoryId') || searchParams.get('category');
    if (urlCategory) {
      if (urlCategory.toUpperCase() === 'ALL') {
        setSelectedCategory('ALL');
      } else {
        const match = categoriesList.find(
          (c) =>
            String(c.id) === String(urlCategory) ||
            c.slug.toUpperCase() === urlCategory.toUpperCase()
        );
        if (match) setSelectedCategory(match.id);
      }
    } else if (!urlCategory) {
      setSelectedCategory('ALL');
    }
  }, [searchParams, categoriesList]);

  useEffect(() => {
    if (initialType && String(initialType).toUpperCase() !== 'ALL') {
      const match = categoriesList.find(
        (c) =>
          String(c.id) === String(initialType) ||
          c.slug === initialType
      );
      if (match) setSelectedCategory(match.id);
    }
  }, [initialType, categoriesList]);

  const handleCampusChange = (campusId) => {
    setSelectedCampus(campusId);
    setSelectedCategory('ALL');
    const newParams = new URLSearchParams(searchParams);
    if (campusId) {
      newParams.set('campus', campusId.toUpperCase() === 'ALL' ? 'ALL' : campusId);
    } else {
      newParams.delete('campus');
    }
    newParams.set('categoryId', 'ALL');
    newParams.delete('category');
    setSearchParams(newParams);
  };

  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    const newParams = new URLSearchParams(searchParams);
    if (catId && String(catId).toUpperCase() !== 'ALL') {
      newParams.set('categoryId', catId);
    } else {
      newParams.set('categoryId', 'ALL');
    }
    newParams.delete('category');
    setSearchParams(newParams);
  };

  const handleSearchChange = (query) => {
    const newParams = new URLSearchParams(searchParams);
    if (query && query.trim()) {
      newParams.set('search', query.trim());
    } else {
      newParams.delete('search');
    }
    setSearchParams(newParams);
  };

  const handleSortChange = (sortType) => {
    const newParams = new URLSearchParams(searchParams);
    if (sortType && sortType !== 'default') {
      newParams.set('sort', sortType);
    } else {
      newParams.delete('sort');
    }
    setSearchParams(newParams);
  };

  // Filter listings based on selected campus and category
  const filteredListings = useMemo(() => {
    let result = listings;

    // 1. Campus filter (matches location or seller.campus from backend)
    if (selectedCampus && selectedCampus.toUpperCase() !== 'ALL') {
      const target = selectedCampus.toLowerCase();
      result = result.filter((item) => {
        const itemLocation = (item.location || '').toLowerCase();
        const sellerCampus = (item.seller?.campus || '').toLowerCase();
        const itemCampus = (item.campus || '').toLowerCase();

        return (
          itemLocation.includes(target) ||
          sellerCampus.includes(target) ||
          itemCampus.includes(target)
        );
      });
    }

    // 2. Category filter
    if (selectedCategory && String(selectedCategory).toUpperCase() !== 'ALL') {
      const targetCatId = String(selectedCategory);
      result = result.filter((item) => {
        // Direct match on backend product.categoryId or category.id
        const itemCatId = item.categoryId ?? item.category_id ?? item.category?.id;
        if (itemCatId !== undefined && itemCatId !== null && String(itemCatId) === targetCatId) {
          return true;
        }

        const itemCat = (item.category?.name || item.category?.slug || (typeof item.category === 'string' ? item.category : '')).toLowerCase();
        const matched = categoriesList.find((c) => String(c.id) === targetCatId);
        if (matched) {
          const matchName = (matched.name || '').toLowerCase();
          const matchSlug = (matched.slug || '').toLowerCase();
          if (itemCat && (itemCat === matchName || itemCat === matchSlug)) {
            return true;
          }
        }

        return false;
      });
    }

    return result;
  }, [listings, selectedCampus, selectedCategory, categoriesList]);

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

        {/* Product Search Bar & Price Sort Filter (Delegated to backend) */}
        <ProductSearchSort
          searchValue={searchParam}
          onSearchChange={handleSearchChange}
          sortValue={sortParam}
          onSortChange={handleSortChange}
        />

        {/* Mini Card: Campus Selector (Rabat, Khouribga, Tetouan, Benguerir) */}
        <Card rounded="2xl" padding="sm" className="mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin size={18} className="text-indigo-600 shrink-0" />
              <div>
                <span className="text-xs font-bold text-slate-900 block leading-tight">
                  {t('campuses.title', 'Campus')}
                </span>
                <span className="text-[11px] text-slate-400">
                  {selectedCampus === 'ALL'
                    ? t('campuses.allSubtitle', 'Showing listings from all campuses')
                    : `${t('campuses.filterSubtitle', 'Campus')}: ${selectedCampus}`}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
              {CAMPUSES.map((campus) => (
                <FilterPill
                  key={campus.id}
                  label={t(campus.nameKey, campus.defaultName)}
                  isSelected={selectedCampus === campus.id}
                  onClick={() => handleCampusChange(campus.id)}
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
                icon={cat.icon || null}
                label={cat.name}
                isSelected={String(selectedCategory) === String(cat.id)}
                onClick={() => handleCategoryChange(cat.id)}
              />
            ))}
          </div>
        </Card>

        {/* Listings Grid */}
        {filteredListings.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredListings.map((product) => (
              <ProductCard
                key={`${product.type}-${product.id}`}
                product={product}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}

        {/* Empty state when no listings found */}
        {!loading && filteredListings.length === 0 && (
          <EmptyState />
        )}

        {/* Product Details & Seller Modal Popup */}
        <ProductModal
          isOpen={!!selectedProduct}
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onSelectProduct={(prod) => setSelectedProduct(prod)}
          allProducts={listings}
        />
      </main>
    </div>
  );
}
