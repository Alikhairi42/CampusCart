import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { User, MapPin, Mail, Star, Package, MessageCircle, ShieldCheck } from 'lucide-react';
import StoreNavbar from '../../components/shared/StoreNavbar';
import { mockSellerInfo } from '../../data/mockSellerData';

export default function PublicProfile() {
  const { id } = useParams();

  const sellerInfo = { ...mockSellerInfo, id: id || mockSellerInfo.id };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-20">
      <StoreNavbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 relative z-10">
        
        {/* Profile Header (Public) */}
        <div className="flex flex-col md:flex-row gap-8 items-start md:items-center mb-12 p-8 bg-white rounded-3xl border border-slate-200 shadow-sm">
          
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full border-4 border-slate-50 shadow-md overflow-hidden bg-white flex items-center justify-center">
              {sellerInfo.avatar ? (
                <img src={sellerInfo.avatar} alt={sellerInfo.name} className="w-full h-full object-cover" />
              ) : (
                <User size={48} className="text-slate-300" />
              )}
            </div>
            <div className="absolute bottom-1 right-1 bg-emerald-500 text-white p-1.5 rounded-full border-2 border-white" title="Verified Seller">
              <ShieldCheck size={16} />
            </div>
          </div>

          {/* User Info */}
          <div className="flex-grow w-full">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              {sellerInfo.name}
            </h1>
            
            <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-3">
              <span className="flex items-center gap-1.5">
                <Mail size={16} className="text-slate-400" /> {sellerInfo.email}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin size={16} className="text-slate-400" /> {sellerInfo.location}
              </span>
            </div>

            {/* Stats Badges */}
            <div className="flex flex-wrap gap-3 mt-5">
              <div className="flex items-center gap-2 bg-amber-50 text-amber-700 px-4 py-2 rounded-xl font-bold">
                <Star size={18} className="fill-amber-500 text-amber-500" /> 
                {sellerInfo.stats.rating} ({sellerInfo.stats.reviews} Reviews)
              </div>
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl font-bold">
                <Package size={18} /> 
                {sellerInfo.stats.sales}+ Sales
              </div>
            </div>
          </div>
          
          {/* Action Button */}
          <div className="flex flex-col gap-3 w-full md:w-auto mt-4 md:mt-0">
            <Link to="/messages" className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-indigo-600 text-white px-8 py-3.5 rounded-2xl font-bold transition-colors shadow-lg shadow-slate-200">
              <MessageCircle size={18} /> Contact Seller
            </Link>
          </div>
        </div>

        {/* Seller's Products */}
        <div>
          <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3">
            Products by {sellerInfo.name}
            <span className="bg-slate-200 text-slate-600 text-sm px-3 py-1 rounded-full">{sellerInfo.products.length}</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {sellerInfo.products.map(product => (
              <Link key={product.id} to={`/product/${product.id}`} className="group bg-white rounded-3xl border border-slate-200 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="h-48 w-full overflow-hidden bg-slate-100">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5">
                  <span className="text-xs font-bold text-indigo-500 uppercase tracking-wider mb-2 block">{product.category}</span>
                  <h3 className="font-bold text-slate-900 mb-2 line-clamp-1">{product.title}</h3>
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-lg font-black text-slate-900">${product.price.toFixed(2)}</span>
                    <span className="text-sm font-bold text-slate-500 group-hover:text-indigo-600 transition-colors">View Details &rarr;</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
