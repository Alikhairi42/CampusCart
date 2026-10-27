import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header, ProductCard, ProductModal } from '../../components';
import useListings from '../../hooks/useListings';

// Home component: clean and lightweight landing page
// Shows a simple banner and featured marketplace products
export default function Home() {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [allProducts] = useListings();

  // Show the first 8 products for a clean preview
  const featuredProducts = allProducts.slice(0, 8);


  return (
    <div className="font-sans min-h-screen bg-slate-50">
      <Header />

      {/* Simple, clean hero header without heavy animations */}
      <div className="w-full bg-slate-900 text-white pt-24 sm:pt-36 pb-12 sm:pb-16 px-4 sm:px-12 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="inline-block px-3 py-1 text-xs font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 rounded-full mb-4">
            {t('home.badge')}
          </span>
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black tracking-tight mb-4">
            {t('home.title')}
          </h1>
          <p className="text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto mb-8">
            {t('home.subtitle')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/marketplace"
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-3 rounded-xl transition-colors text-sm"
            >
              {t('home.browse')}
            </Link>
            <Link
              to="/profile"
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold px-6 py-3 rounded-xl transition-colors text-sm"
            >
              {t('home.sell')}
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-slate-900">{t('home.featuredTitle')}</h2>
            <p className="text-sm text-slate-500">{t('home.featuredSubtitle')}</p>
          </div>
          <Link
            to="/marketplace"
            className="text-sm font-bold text-indigo-600 hover:text-indigo-500 transition-colors"
          >
            {t('home.viewAll')}
          </Link>
        </div>

        {/* Product Grid */}
        {featuredProducts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Product Details & Seller Modal Popup */}
      <ProductModal
        isOpen={!!selectedProduct}
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onSelectProduct={(prod) => setSelectedProduct(prod)}
        allProducts={allProducts}
      />
    </div>
  );
}