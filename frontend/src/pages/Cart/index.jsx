import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import StoreNavbar from '../../components/shared/StoreNavbar';
import { useCart } from '../../context/CartContext';
import { useTranslation } from 'react-i18next';

export default function Cart() {
  const { t } = useTranslation();
  const { cartItems, removeFromCart, updateQuantity, getCartTotal } = useCart();

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <StoreNavbar />
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        
        <h1 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-3">
          <ShoppingBag className="text-indigo-600" size={32} />
          {t('cart.title')}
        </h1>

        {cartItems.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[400px]">
            <div className="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="text-slate-400" size={48} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-3">{t('cart.empty')}</h2>
            <p className="text-slate-500 mb-8">{t('cart.emptyDesc')}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/sellers/digital" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-colors">
                {t('cart.shopDigital')}
              </Link>
              <Link to="/sellers/physical" className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold transition-colors">
                {t('cart.shopPhysical')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-10">
            {/* Cart Items List */}
            <div className="flex-grow space-y-6">
              {cartItems.map((item) => (
                <div key={`${item.type}-${item.id}`} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col sm:flex-row gap-6 items-center sm:items-stretch">
                  <div className="w-32 h-32 flex-shrink-0 rounded-2xl overflow-hidden bg-slate-100">
                    <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-grow flex flex-col justify-between w-full">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <span className={`text-xs font-bold px-2 py-1 rounded-md mb-2 inline-block ${item.type === 'digital' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'}`}>
                          {item.type.toUpperCase()}
                        </span>
                        <h3 className="text-xl font-bold text-slate-900 leading-tight pr-4">{item.title}</h3>
                      </div>
                      <span className="text-xl font-black text-slate-900">{item.price}</span>
                    </div>

                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center gap-4 bg-slate-50 border border-slate-200 rounded-xl p-1">
                        <button onClick={() => updateQuantity(item.id, item.type, item.quantity - 1)} className="p-2 hover:bg-white rounded-lg text-slate-600 transition-colors shadow-sm">
                          <Minus size={16} />
                        </button>
                        <span className="font-bold w-6 text-center text-slate-900">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.id, item.type, item.quantity + 1)} className="p-2 hover:bg-white rounded-lg text-slate-600 transition-colors shadow-sm">
                          <Plus size={16} />
                        </button>
                      </div>

                      <button onClick={() => removeFromCart(item.id, item.type)} className="text-red-500 hover:bg-red-50 p-2 rounded-xl transition-colors flex items-center gap-2 text-sm font-semibold">
                        <Trash2 size={18} /> <span className="hidden sm:inline">{t('cart.remove')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:w-96 flex-shrink-0">
              <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 sticky top-32">
                <h2 className="text-xl font-black text-slate-900 mb-6">{t('cart.orderSummary')}</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-slate-600">
                    <span>{t('cart.subtotal')}</span>
                    <span className="font-semibold text-slate-900">${getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>{t('cart.tax')}</span>
                    <span className="font-semibold text-slate-900">{t('cart.taxCalc')}</span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6 mb-8 flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-900">{t('cart.total')}</span>
                  <span className="text-3xl font-black text-slate-900">${getCartTotal().toFixed(2)}</span>
                </div>

                <Link to="/checkout" className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-colors group">
                  {t('cart.proceed')}
                  <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
