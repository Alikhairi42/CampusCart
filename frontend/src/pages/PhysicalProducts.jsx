import React, { useState } from 'react';
import { ShoppingCart, Shield, Truck, PackageCheck, Star, Filter, SlidersHorizontal, ChevronDown, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import StoreNavbar from '../components/StoreNavbar';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { physicalProducts } from '../data/mockProducts';

export default function PhysicalProducts() {
  const { addToCart } = useCart();
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedRating, setSelectedRating] = useState(null);
  const [sortBy, setSortBy] = useState('Most Popular');
  const [isSortOpen, setIsSortOpen] = useState(false);

  const toggleCategory = (cat) => {
    setSelectedCategories(prev => 
      prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
    );
  };

  const products = physicalProducts;

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <StoreNavbar type="physical" />
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 mb-6">
            Shop Top <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500">Physical Products</span>
          </h1>
          <p className="text-lg text-slate-600">
            Discover carefully curated goods delivered straight to your door. From tech gadgets to home essentials.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filter */}
          <div className="w-full lg:w-1/4 shrink-0 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm sticky top-28">
              <div className="flex items-center gap-2 font-black text-lg text-slate-900 mb-6 pb-4 border-b border-slate-100">
                <Filter size={20} /> Filters
              </div>

              {/* Price Range */}
              <div className="mb-6">
                <h3 className="font-bold text-sm text-slate-900 mb-4">Price Range</h3>
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1">
                    <span className="text-xs text-slate-500 mb-1 block">Min ($)</span>
                    <input type="number" defaultValue={0} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400" />
                  </div>
                  <div className="text-slate-300 mt-5">-</div>
                  <div className="flex-1">
                    <span className="text-xs text-slate-500 mb-1 block">Max ($)</span>
                    <input type="number" defaultValue={500} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-400" />
                  </div>
                </div>
                <input type="range" min="0" max="1000" className="w-full accent-emerald-600" />
              </div>

              {/* Categories */}
              <div className="mb-6 pt-6 border-t border-slate-100">
                <h3 className="font-bold text-sm text-slate-900 mb-4">Categories</h3>
                <div className="space-y-3">
                  {['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Beauty'].map(cat => (
                    <label key={cat} onClick={() => toggleCategory(cat)} className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedCategories.includes(cat) ? 'bg-emerald-600 border-emerald-600' : 'border-slate-300 bg-white group-hover:border-emerald-400'}`}>
                        <Check size={12} className={selectedCategories.includes(cat) ? 'text-white' : 'text-transparent'} />
                      </div>
                      <span className={`text-sm ${selectedCategories.includes(cat) ? 'text-slate-900 font-bold' : 'text-slate-600 group-hover:text-slate-900'}`}>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div className="pt-6 border-t border-slate-100">
                <h3 className="font-bold text-sm text-slate-900 mb-4">Minimum Rating</h3>
                <div className="space-y-3">
                  {[5, 4, 3].map(rating => (
                    <label key={rating} onClick={() => setSelectedRating(rating === selectedRating ? null : rating)} className="flex items-center justify-between cursor-pointer group">
                      <div className="flex items-center gap-2">
                        <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${selectedRating === rating ? 'border-emerald-600' : 'border-slate-300 bg-white group-hover:border-emerald-400'}`}>
                          {selectedRating === rating && <div className="w-2.5 h-2.5 rounded-full bg-emerald-600" />}
                        </div>
                        <div className="flex items-center gap-1">
                          {Array(5).fill(0).map((_, i) => (
                            <Star key={i} size={14} className={i < rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'} />
                          ))}
                        </div>
                      </div>
                      <span className="text-xs text-slate-400">& up</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Products Main Area */}
          <div className="w-full lg:w-3/4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <span className="text-sm font-medium text-slate-500">Showing <span className="font-bold text-slate-900">20</span> physical products</span>
              
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500">Sort by:</span>
                <div className="relative cursor-pointer">
                  <div 
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="flex items-center gap-2 text-sm font-bold text-slate-900 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 hover:border-emerald-300 transition-colors"
                  >
                    {sortBy} <ChevronDown size={14} className={`transition-transform duration-300 ${isSortOpen ? 'rotate-180' : ''}`} />
                  </div>
                  
                  {isSortOpen && (
                    <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-100 rounded-xl shadow-xl z-10 py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                      {['Most Popular', 'Newest', 'Price: Low to High', 'Price: High to Low'].map(option => (
                        <div 
                          key={option}
                          onClick={() => { setSortBy(option); setIsSortOpen(false); }}
                          className={`px-4 py-2 text-sm transition-colors hover:bg-slate-50 ${sortBy === option ? 'font-bold text-emerald-600 bg-emerald-50/30' : 'text-slate-700'}`}
                        >
                          {option}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product} 
                  onAddToCart={(p) => addToCart({ ...p, type: 'physical' })} 
                  linkState={{ product: { ...product, type: 'physical' } }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Trust Indicators */}
        <div className="mt-20 flex flex-wrap justify-center gap-8 md:gap-16 border-t border-slate-200 pt-10">
          <div className="flex items-center gap-3 text-slate-600">
            <Shield size={24} className="text-indigo-500" />
            <span className="font-semibold text-sm">Secure Payment</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <Truck size={24} className="text-emerald-500" />
            <span className="font-semibold text-sm">Fast Shipping</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600">
            <PackageCheck size={24} className="text-amber-500" />
            <span className="font-semibold text-sm">Easy Returns</span>
          </div>
        </div>

      </div>
    </div>
  );
}
