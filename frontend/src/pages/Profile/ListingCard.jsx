import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function ListingCard({ listing, onEdit, onDelete }) {
  const { t } = useTranslation();
  return (
    <div className="border border-slate-100 rounded-2xl overflow-hidden hover:border-emerald-100 hover:shadow-md transition-all group flex flex-col">
      <div className="h-40 w-full overflow-hidden relative">
        <img src={listing.image} alt={listing.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
        <div className="absolute top-3 right-3">
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${
            listing.status === 'Active' ? 'bg-emerald-500/90 text-white' : 'bg-slate-900/90 text-white'
          }`}>
            {listing.status === 'Active' ? 'Actif' : listing.status}
          </span>
        </div>
      </div>
      <div className="p-5 flex flex-col flex-grow">
        <h4 className="font-bold text-slate-900 mb-1">{listing.title}</h4>
        <div className="flex justify-between items-end mt-auto pt-4">
          <span className="font-black text-emerald-600 text-lg">{listing.price}</span>
          <span className="text-xs font-medium text-slate-400">{listing.views} {t('profile.views')}</span>
        </div>
        
        {/* Edit / Delete Actions */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-100">
          <button 
            onClick={() => onEdit(listing)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 py-2 rounded-xl text-xs font-bold transition-colors"
          >
            <Edit2 size={14} /> {t('profile.edit')}
          </button>
          <button 
            onClick={() => onDelete(listing)}
            className="flex-1 flex items-center justify-center gap-1.5 bg-slate-50 hover:bg-red-50 text-slate-600 hover:text-red-500 py-2 rounded-xl text-xs font-bold transition-colors"
          >
            <Trash2 size={14} /> {t('profile.delete')}
          </button>
        </div>
      </div>
    </div>
  );
}
