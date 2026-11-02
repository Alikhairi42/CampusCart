import React, { useState, useMemo, useEffect } from 'react';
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
  Dumbbell 
} from 'lucide-react';
import { Header, ProductCard, ProductModal } from '../../components';
import useListings from '../../hooks/useListings';
import { CATEGORIES } from '../../constants/categories';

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
// Allows filtering by All + 8 Main Categories
export default function Marketplace({ initialType = 'ALL' }) {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Fetch listings from backend
  const [listings, , { loading }] = useListings('ALL');

  useEffect(() => {
    if (initialType && initialType !== 'ALL') {
      const match = CATEGORIES.find(
        (c) => c.id === initialType || c.slug === initialType || c.type === initialType
      );
      if (match) setSelectedCategory(match.id);
    }
  }, [initialType]);

  // Filter listings strictly based on product category from backend
  const filteredListings = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'ALL') {
      return listings;
    }

    const catObj = CATEGORIES.find(
      (c) => c.id === selectedCategory || c.slug === selectedCategory
    );
    if (!catObj) return listings;

    return listings.filter((item) => {
      // 1. Direct match on backend product.category (slug, name, or id)
      const itemCat = (item.category?.slug || item.category?.name || item.category || '').toLowerCase();
      if (itemCat && (itemCat === catObj.slug || itemCat === catObj.id.toLowerCase())) {
        return true;
      }

      // 2. Type match if digital services
      if (catObj.id === 'DIGITAL_SERVICES' && item.type === 'SERVICE') {
        return true;
      }

      return false;
    });
  }, [listings, selectedCategory]);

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

        {/* Categories Bar */}
        <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-200 shadow-xs mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const IconComp = CATEGORY_ICONS[cat.iconName] || LayoutGrid;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/80'
                  }`}
                >
                  <IconComp size={15} className={isSelected ? 'text-white' : 'text-slate-500'} />
                  <span>{t(cat.nameKey, cat.defaultName)}</span>
                </button>
              );
            })}
          </div>
        </div>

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
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <p className="text-slate-500 text-sm">
              {t('marketplace.noProducts')}
            </p>
          </div>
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
