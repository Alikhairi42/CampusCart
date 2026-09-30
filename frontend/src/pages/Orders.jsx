import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, Package, Truck, CheckCircle2, Clock, XCircle, 
  ArrowLeft, ChevronDown, Star, RotateCcw, Eye
} from 'lucide-react';
import StoreNavbar from '../components/StoreNavbar';
import { useAuth } from '../context/AuthContext';

import { mockOrders } from '../data/mockOrdersData';

const statusConfig = {
  Delivered: { color: 'text-emerald-700 bg-emerald-100', dot: 'bg-emerald-500' },
  Processing: { color: 'text-amber-700 bg-amber-100', dot: 'bg-amber-400' },
  Shipped: { color: 'text-blue-700 bg-blue-100', dot: 'bg-blue-500' },
  Cancelled: { color: 'text-red-700 bg-red-100', dot: 'bg-red-400' },
};

export default function Orders() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [expandedOrder, setExpandedOrder] = useState(null);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <StoreNavbar />
        <div className="text-center">
          <ShoppingBag size={48} className="text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Sign in to view Orders</h1>
          <p className="text-slate-500">You need to be logged in to see your order history.</p>
        </div>
      </div>
    );
  }

  const filters = ['All', 'Delivered', 'Processing', 'Shipped', 'Cancelled'];
  const filtered = filter === 'All' ? mockOrders : mockOrders.filter(o => o.status === filter);

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-28">
      <StoreNavbar />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-500">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-3">
              <ShoppingBag className="text-indigo-600" size={30} /> My Orders
            </h1>
            <p className="text-slate-500 text-sm mt-1">{filtered.length} order{filtered.length !== 1 ? 's' : ''} found</p>
          </div>
        </div>

        <div className="flex gap-2 flex-wrap mb-8">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${filter === f ? 'bg-slate-900 text-white shadow-md' : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-400'}`}
            >
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-slate-100">
            <ShoppingBag size={48} className="text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-slate-700 mb-2">No orders found</h3>
            <p className="text-slate-400 mb-6">You have no {filter !== 'All' ? filter.toLowerCase() : ''} orders.</p>
            <Link to="/sellers" className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-colors inline-block">
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(order => {
              const sc = statusConfig[order.status];
              const isOpen = expandedOrder === order.id;
              return (
                <div key={order.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
                  <button
                    onClick={() => setExpandedOrder(isOpen ? null : order.id)}
                    className="w-full text-left p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center shrink-0">
                        <Package size={22} className="text-indigo-600" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Order {order.id}</p>
                        <p className="font-bold text-slate-900">{order.items.length} item{order.items.length > 1 ? 's' : ''}</p>
                        <p className="text-xs text-slate-400">{order.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold ${sc.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                        {order.status}
                      </span>
                      <span className="text-xl font-black text-slate-900">{order.total}</span>
                      <ChevronDown size={18} className={`text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 border-t border-slate-100 pt-5">
                      <div className="space-y-4 mb-5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex gap-4 items-center">
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            <div className="flex-grow">
                              <h4 className="font-bold text-slate-900 text-sm">{item.name}</h4>
                              <p className="text-xs text-slate-400">Qty: {item.qty} · <span className={`font-bold ${item.type === 'digital' ? 'text-indigo-600' : 'text-emerald-600'}`}>{item.type}</span></p>
                            </div>
                            <span className="font-black text-slate-900">{item.price}</span>
                          </div>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-3 pt-4 border-t border-slate-100">
                        {order.status === 'Delivered' && (
                          <button className="flex items-center gap-2 bg-amber-50 hover:bg-amber-100 text-amber-700 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                            <Star size={14} className="fill-current" /> Leave Review
                          </button>
                        )}
                        <button className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                          <Eye size={14} /> View Details
                        </button>
                        {order.status !== 'Cancelled' && (
                          <button className="flex items-center gap-2 bg-slate-50 hover:bg-slate-100 text-slate-700 px-4 py-2 rounded-xl text-sm font-bold transition-colors">
                            <RotateCcw size={14} /> Return / Refund
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
