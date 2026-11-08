import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  LayoutGrid, 
  Car, 
  Smartphone, 
  Sparkles, 
  Shirt, 
  BookOpen, 
  Building2, 
  Armchair, 
  Dumbbell,
  MapPin
} from 'lucide-react';
import { Header, ProductCard, ProductModal } from '../../components';
import useListings from '../../hooks/useListings';
import { CATEGORIES } from '../../constants/categories';
import { CAMPUSES } from '../../constants/campuses';
import { FilterPill, EmptyState, Button, Card } from '../../components/ui';

const CATEGORY_ICONS = {
  LayoutGrid,
  Car,
  Smartphone,
  Sparkles,
  Shirt,
  BookOpen,
  Building2,
  Armchair,
  Dumbbell,
};

// Unified Marketplace Component
// Allows filtering by Campus (Rabat, Khouribga, Tetouan, Benguerir) + Categories
export default function Marketplace({ initialType = 'ALL' }) {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();

  const campusFromUrl = searchParams.get('campus') || 'ALL';
  const [selectedCampus, setSelectedCampus] = useState(campusFromUrl);
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Memoize filters sent to API (backend query params)
  const listingFilters = useMemo(() => ({
    campus: selectedCampus,
    category: selectedCategory,
  }), [selectedCampus, selectedCategory]);

  // Fetch listings from backend
  const [listings, , { loading }] = useListings(listingFilters);

  useEffect(() => {
    const urlCampus = searchParams.get('campus');
    if (urlCampus && CAMPUSES.some((c) => c.id.toLowerCase() === urlCampus.toLowerCase())) {
      const match = CAMPUSES.find((c) => c.id.toLowerCase() === urlCampus.toLowerCase());
      setSelectedCampus(match.id);
    } else if (!urlCampus) {
      setSelectedCampus('ALL');
    }
  }, [searchParams]);

  useEffect(() => {
    if (initialType && initialType !== 'ALL') {
      const match = CATEGORIES.find(
        (c) => c.id === initialType || c.slug === initialType || c.type === initialType
      );
      if (match) setSelectedCategory(match.id);
    }
  }, [initialType]);

  const handleCampusChange = (campusId) => {
    setSelectedCampus(campusId);
    setSelectedCategory('ALL');
    const newParams = new URLSearchParams(searchParams);
    if (campusId && campusId !== 'ALL') {
      newParams.set('campus', campusId);
    } else {
      newParams.delete('campus');
    }
    setSearchParams(newParams);
  };

  // Filter listings based on selected campus and category
  const filteredListings = useMemo(() => {
    let result = listings;

    // 1. Campus filter (matches location or seller.campus from backend)
    if (selectedCampus && selectedCampus !== 'ALL') {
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
    if (selectedCategory && selectedCategory !== 'ALL') {
      const catObj = CATEGORIES.find(
        (c) => c.id === selectedCategory || c.slug === selectedCategory
      );
      if (catObj) {
        result = result.filter((item) => {
          // Direct match on backend product.category (slug, name, or id)
          const itemCat = (item.category?.slug || item.category?.name || item.category || '').toLowerCase();
          const targetSlug = catObj.slug.toLowerCase();
          const targetId = catObj.id.toLowerCase();

          if (itemCat && (itemCat === targetSlug || itemCat === targetId)) {
            return true;
          }

          // Semantic matching between frontend category constants and backend category names
          if (catObj.id === 'CLOTHING' && (itemCat.includes('cloth') || itemCat.includes('fashion'))) return true;
          if (catObj.id === 'SMART_DEVICES' && (itemCat.includes('electr') || itemCat.includes('device') || itemCat.includes('tech'))) return true;
          if (catObj.id === 'BOOKS' && itemCat.includes('book')) return true;
          if (catObj.id === 'VEHICLES' && (itemCat.includes('car') || itemCat.includes('vehic'))) return true;
          if (catObj.id === 'HOME_FURNITURE' && (itemCat.includes('furnit') || itemCat.includes('home'))) return true;

          // Type match if digital services
          if (catObj.id === 'DIGITAL_SERVICES' && item.type === 'SERVICE') {
            return true;
          }

          return false;
        });
      }
    }

    return result;
  }, [listings, selectedCampus, selectedCategory]);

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
            {CATEGORIES.map((cat) => (
              <FilterPill
                key={cat.id}
                icon={CATEGORY_ICONS[cat.iconName] || LayoutGrid}
                label={t(cat.nameKey, cat.defaultName)}
                isSelected={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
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
