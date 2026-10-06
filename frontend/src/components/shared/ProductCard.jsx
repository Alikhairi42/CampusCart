import React from 'react';
import { ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, onAddToCart, linkState }) {
  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl hover:-translate-y-1 hover:border-indigo-200 transition-all duration-300 group flex flex-col">
      <Link 
        to={`/product/${product.id}`} 
        state={linkState}
        className="w-full h-44 relative overflow-hidden bg-slate-100 block cursor-pointer"
      >
        <img 
          src={product.image} 
          alt={product.title} 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </Link>
      <div className="p-6 flex flex-col flex-grow">
        <Link 
          to={`/product/${product.id}`} 
          state={linkState}
          className="flex-grow flex flex-col cursor-pointer"
        >
          <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors mb-2 line-clamp-1">
            {product.title}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-6 flex-grow">
            {product.description}
          </p>
        </Link>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
          <span className="text-xl font-black text-slate-900">{product.price}</span>
          <button 
            onClick={() => onAddToCart(product)}
            className="bg-slate-900 hover:bg-indigo-600 text-white px-4 py-2 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 active:scale-95 text-sm"
          >
            <ShoppingCart size={16} />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
