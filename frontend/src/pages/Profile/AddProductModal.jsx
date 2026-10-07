import React, { useState } from 'react';
import { Camera } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AddProductModal({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [productForm, setProductForm] = useState({
    title: '', price: '', category: '', type: 'physical', description: '', images: []
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl relative my-8">
        <button onClick={onClose} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
        <h2 className="text-2xl font-black text-slate-900 mb-6">{t('profile.addNewListing')}</h2>
        
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">{t('profile.productTitle')}</label>
              <input type="text" placeholder={t('profile.productTitlePlaceholder')} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400" />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">{t('profile.price')}</label>
              <input type="number" placeholder="0.00" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400" />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">{t('profile.description')}</label>
            <textarea rows="3" placeholder={t('profile.descriptionPlaceholder')} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-indigo-400"></textarea>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1 flex justify-between">
              <span>{t('profile.productImages')}</span>
              <span className="text-slate-400 font-normal">{productForm.images.length}/6 {t('profile.uploaded')}</span>
            </label>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 mb-2">
              {productForm.images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg border border-slate-200 overflow-hidden group bg-slate-100">
                  <img src={img} alt={`Upload ${idx+1}`} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => {
                      const newImgs = [...productForm.images];
                      newImgs.splice(idx, 1);
                      setProductForm({...productForm, images: newImgs});
                    }}
                    className="absolute inset-0 bg-black/50 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
              ))}
              
              {productForm.images.length < 6 && (
                <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 flex flex-col items-center justify-center text-slate-400 hover:text-indigo-500 hover:border-indigo-400 hover:bg-indigo-50 transition-colors cursor-pointer">
                  <Camera size={24} className="mb-1" />
                  <span className="text-[10px] font-bold uppercase">{t('profile.addPhoto')}</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        const url = URL.createObjectURL(e.target.files[0]);
                        setProductForm({...productForm, images: [...productForm.images, url]});
                      }
                    }}
                  />
                </label>
              )}
            </div>
            <p className="text-xs text-slate-400">{t('profile.uploadHelp')}</p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex gap-3">
            <button onClick={onClose} className="flex-1 bg-slate-100 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-200 transition-colors">{t('profile.cancel')}</button>
            <button 
              onClick={() => {
                alert(t('profile.productAdded'));
                onClose();
                setProductForm({title: '', price: '', category: '', type: 'physical', description: '', images: []});
              }}
              className="flex-[2] bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200"
            >
              {t('profile.publishListing')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
