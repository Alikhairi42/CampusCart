import React from 'react';
import { Clock } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function OrderCard({ order }) {
  const { t } = useTranslation();
  return (
    <div className="border border-slate-100 rounded-2xl p-5 hover:border-indigo-100 hover:shadow-md transition-all group">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4 pb-4 border-b border-slate-100">
        <div>
          <p className="text-xs text-slate-400 font-bold mb-1">{t('profile.orderId')} {order.id}</p>
          <p className="text-sm font-medium text-slate-700 flex items-center gap-1"><Clock size={14}/> {order.date}</p>
        </div>
        <div className="flex items-center gap-4">
          <span className={`px-3 py-1 rounded-full text-xs font-bold ${
            order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}>
            {t(`orders.filters.${order.status}`)}
          </span>
          <span className="font-black text-slate-900 text-lg">{order.total}</span>
        </div>
      </div>
      
      {order.items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-50">
            <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm sm:text-base">{item.name}</h4>
            <p className="text-slate-500 text-sm">{item.price}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
