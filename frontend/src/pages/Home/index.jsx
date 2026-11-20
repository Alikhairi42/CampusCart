import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Header, ProductCard, ProductModal } from '../../components';
import { EmptyState, Button, Badge, Pagination } from '../../components/ui';
import useListings from '../../hooks/useListings';
import usePagination from '../../hooks/usePagination';

// Home component: clean and lightweight landing page
// Shows a simple banner and featured marketplace products
/////////////
export default function Home() {
  const { t } = useTranslation();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [allProducts, , { loading }] = useListings();

  // 16 products per page (4 rows x 4 columns)
  const {
    currentItems: paginatedProducts,
    currentPage,
    totalPages,
    setCurrentPage,
  } = usePagination(allProducts, 16);

  return (
    <div className="font-sans min-h-screen bg-slate-50">
      <Header />

      {/* Hero Banner with custom CampusCart illustration and overlaid content */}
      <div className="w-full relative bg-[#0F172A] border-b border-slate-800/80 overflow-hidden flex items-center justify-center min-h-[360px] sm:min-h-[420px] md:min-h-[450px]">
        {/* SVG Background Banner */}
        <img
          src="/hero-bg.svg"
          alt="CampusCart Hero Banner"
          className="absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
        />

        {/* Soft dark overlay for crystal clear text readability */}
        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-[0.5px]" />

        {/* Content Overlaid */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 py-12 sm:py-16 text-center flex flex-col items-center">
          {/* Badge */}
          <Badge
            pill
            className="!bg-orange-500/20 !text-orange-300 border !border-orange-500/40 shadow-sm shadow-orange-500/25 mb-4 px-4 py-1 text-xs font-black tracking-wider backdrop-blur-xs flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
            {t('home.heroBadge', 'CampusCart Students')}
          </Badge>

          {/* Title */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight max-w-3xl mb-6 drop-shadow-sm">
            {t('home.heroTitle', 'Buy, Sell & Trade Across Your Campuses with Ease')}
          </h1>

          {/* Action Buttons: Our Products & About Us */}
          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 mt-2">
            <Link to="/marketplace">
              <Button
                variant="primary"
                size="lg"
                className="!font-black text-lg sm:text-xl px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl shadow-xl shadow-indigo-600/35 hover:shadow-indigo-600/50 hover:scale-105 active:scale-98 transition-all tracking-wide"
              >
                <span className="font-black tracking-wide">{t('home.ourProducts', 'Our Products')}</span>
              </Button>
            </Link>

            <Link to="/termsofservice">
              <Button
                variant="secondary"
                size="lg"
                className="!font-black text-lg sm:text-xl px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl bg-slate-800/95 hover:bg-slate-700/95 text-white border-2 border-slate-600/80 hover:border-indigo-400 hover:scale-105 active:scale-98 transition-all backdrop-blur-md shadow-lg shadow-black/20 tracking-wide"
              >
                <span className="font-black tracking-wide">{t('home.aboutUs', 'About Us')}</span>
              </Button>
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
          <Link to="/marketplace">
            <Button variant="link" size="sm" className="font-bold text-indigo-600 hover:text-indigo-500 p-0">
              {t('home.viewAll')}
            </Button>
          </Link>
        </div>

        {/* Product Grid */}
        {paginatedProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {paginatedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={(prod) => setSelectedProduct(prod)}
              />
            ))}
          </div>
        ) : !loading ? (
          <EmptyState />
        ) : null}

        {/* Pagination Controls */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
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