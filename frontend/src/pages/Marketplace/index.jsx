import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Header, ProductCard, ProductModal } from '../../components';
import useListings from '../../hooks/useListings';

// Unified Marketplace Component
// Allows filtering by Type (All / Items / Services)
export default function Marketplace({ initialType = 'ALL' }) {
  const { t } = useTranslation();
  const [listings] = useListings();

  // Filter states
  const [selectedType, setSelectedType] = useState(initialType); // 'ALL' | 'ITEM' | 'SERVICE'
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    if (initialType) {
      setSelectedType(initialType);
    }
  }, [initialType]);

  // Filter listings based on current selected type
  const filteredListings = selectedType === 'ALL'
    ? listings
    : listings.filter((product) => product.type === selectedType);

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

        {/* Filter Controls Bar */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-8">
          <div className="flex items-center">
            {/* Type Selector (All / Items / Services) */}
            <div className="inline-flex p-1 bg-slate-100 rounded-xl text-xs font-bold text-slate-600 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setSelectedType('ALL')}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg transition-colors text-center ${selectedType === 'ALL'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'hover:text-slate-900'
                  }`}
              >
                {t('marketplace.all')}
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('ITEM')}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg transition-colors text-center ${selectedType === 'ITEM'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'hover:text-slate-900'
                  }`}
              >
                {t('marketplace.items')}
              </button>
              <button
                type="button"
                onClick={() => setSelectedType('SERVICE')}
                className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-lg transition-colors text-center ${selectedType === 'SERVICE'
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'hover:text-slate-900'
                  }`}
              >
                {t('marketplace.services')}
              </button>
            </div>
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
