import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Lock, CheckCircle2, ShoppingBag, Truck, ChevronRight } from 'lucide-react';
import StoreNavbar from '../../components/shared/StoreNavbar';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';

export default function Checkout() {
  const { t } = useTranslation();
  const { cartItems, getCartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [shipping, setShipping] = useState({ name: user?.name || '', email: user?.email || '', address: '', city: '', zip: '', country: 'Morocco' });
  const [payment, setPayment] = useState({ cardNumber: '', expiry: '', cvv: '', name: '' });

  const tax = getCartTotal() * 0.05;
  const total = getCartTotal() + tax;

  if (cartItems.length === 0 && step !== 3) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans">
        <StoreNavbar />
        <div className="text-center">
          <ShoppingBag size={48} className="text-slate-300 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-800 mb-2">{t('checkout.empty')}</h1>
          <p className="text-slate-500 mb-6">{t('checkout.emptyDesc')}</p>
          <button onClick={() => navigate('/sellers')} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-indigo-700 transition-colors">
            {t('checkout.goShopping')}
          </button>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      clearCart?.();
      setStep(3);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-28">
      <StoreNavbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => step > 0 && step < 3 ? setStep(step - 1) : navigate('/cart')} className="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-500">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-3xl font-black text-slate-900">{t('checkout.title')}</h1>
        </div>

        {/* Steps */}
        {step < 3 && (
          <div className="flex items-center gap-2 mb-10">
            {t('checkout.steps', { returnObjects: true }).slice(0, 3).map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all ${i === step ? 'bg-slate-900 text-white' : i < step ? 'bg-emerald-100 text-emerald-700' : 'bg-white text-slate-400 border border-slate-200'}`}>
                  {i < step ? <CheckCircle2 size={14} /> : <span>{i + 1}</span>}
                  {s}
                </div>
                {i < 2 && <div className={`flex-grow h-px ${i < step ? 'bg-emerald-400' : 'bg-slate-200'}`} />}
              </React.Fragment>
            ))}
          </div>
        )}

        {step === 3 ? (
          // Confirmation
          <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-16 text-center max-w-xl mx-auto">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 size={40} className="text-emerald-500" />
            </div>
            <h2 className="text-4xl font-black text-slate-900 mb-3">{t('checkout.orderPlaced')}</h2>
            <p className="text-slate-500 text-lg mb-2">{t('checkout.thanks')}</p>
            <p className="text-sm text-slate-400 mb-8">{t('checkout.orderProcessing1')} <strong>ORD-{Math.floor(Math.random() * 90000 + 10000)}</strong> {t('checkout.orderProcessing2')}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button onClick={() => navigate('/profile')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-colors">
                {t('checkout.viewOrders')}
              </button>
              <button onClick={() => navigate('/sellers')} className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-8 py-3 rounded-2xl font-bold transition-colors">
                {t('checkout.continueShopping')}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Main Form */}
            <div className="lg:col-span-2">
              {/* Step 0 — Cart Review */}
              {step === 0 && (
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
                  <h2 className="text-2xl font-black text-slate-900 mb-6">{t('checkout.reviewCart')}</h2>
                  <div className="space-y-4">
                    {cartItems.map(item => (
                      <div key={`${item.type}-${item.id}`} className="flex gap-4 items-center p-4 bg-slate-50 rounded-2xl">
                        <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0">
                          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-grow">
                          <h4 className="font-bold text-slate-900 text-sm">{item.title}</h4>
                          <p className="text-xs text-slate-400">{t('checkout.qty')}: {item.quantity} · <span className={item.type === 'digital' ? 'text-indigo-600 font-bold' : 'text-emerald-600 font-bold'}>{item.type}</span></p>
                        </div>
                        <span className="font-black text-slate-900">{item.price}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setStep(1)} className="mt-8 w-full bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all">
                    {t('checkout.continueShipping')} <ChevronRight size={20} />
                  </button>
                </div>
              )}

              {/* Step 1 — Shipping */}
              {step === 1 && (
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
                  <h2 className="text-2xl font-black text-slate-900 mb-6 flex items-center gap-3"><Truck className="text-indigo-600" /> {t('checkout.shippingInfo')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {[
                      { label: t('checkout.fullName'), key: 'name', placeholder: 'John Doe', type: 'text' },
                      { label: t('checkout.email'), key: 'email', placeholder: 'you@example.com', type: 'email' },
                      { label: t('checkout.address'), key: 'address', placeholder: '123 Main St', type: 'text' },
                      { label: t('checkout.city'), key: 'city', placeholder: 'Casablanca', type: 'text' },
                      { label: t('checkout.zip'), key: 'zip', placeholder: '20000', type: 'text' },
                      { label: t('checkout.country'), key: 'country', placeholder: 'Morocco', type: 'text' },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="block text-sm font-bold text-slate-700 mb-2">{field.label}</label>
                        <input
                          type={field.type}
                          value={shipping[field.key]}
                          onChange={e => setShipping({ ...shipping, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors"
                        />
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setStep(2)} className="mt-8 w-full bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all">
                    {t('checkout.continuePayment')} <ChevronRight size={20} />
                  </button>
                </div>
              )}

              {/* Step 2 — Payment */}
              {step === 2 && (
                <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8">
                  <h2 className="text-2xl font-black text-slate-900 mb-2 flex items-center gap-3"><CreditCard className="text-indigo-600" /> {t('checkout.payment')}</h2>
                  <div className="flex items-center gap-2 mb-6">
                    <Lock size={14} className="text-emerald-500" />
                    <p className="text-sm text-slate-500">{t('checkout.paymentSecure')}</p>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">{t('checkout.cardholder')}</label>
                      <input type="text" value={payment.name} onChange={e => setPayment({ ...payment, name: e.target.value })} placeholder="John Doe" className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">{t('checkout.cardNumber')}</label>
                      <input type="text" value={payment.cardNumber} onChange={e => setPayment({ ...payment, cardNumber: e.target.value })} placeholder="1234 5678 9012 3456" maxLength={19} className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors font-mono" />
                    </div>
                    <div className="grid grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">{t('checkout.expiry')}</label>
                        <input type="text" value={payment.expiry} onChange={e => setPayment({ ...payment, expiry: e.target.value })} placeholder="MM/YY" maxLength={5} className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors" />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">{t('checkout.cvv')}</label>
                        <input type="password" value={payment.cvv} onChange={e => setPayment({ ...payment, cvv: e.target.value })} placeholder="•••" maxLength={4} className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors" />
                      </div>
                    </div>
                  </div>
                  <button onClick={handlePlaceOrder} disabled={loading} className="mt-8 w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all shadow-xl shadow-indigo-500/20">
                    {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <><Lock size={18} /> {t('checkout.placeOrder')} — ${total.toFixed(2)}</>}
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div>
              <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-8 sticky top-32">
                <h3 className="text-xl font-black text-slate-900 mb-6">{t('checkout.orderSummary')}</h3>
                <div className="space-y-3 mb-6">
                  {cartItems.map(item => (
                    <div key={`${item.type}-${item.id}`} className="flex justify-between text-sm">
                      <span className="text-slate-600 truncate flex-grow mr-2">{item.title} × {item.quantity}</span>
                      <span className="font-bold text-slate-900 shrink-0">{item.price}</span>
                    </div>
                  ))}
                </div>
                <div className="border-t border-slate-100 pt-4 space-y-3 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <span>{t('checkout.subtotal')}</span><span className="font-semibold text-slate-800">${getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>{t('checkout.taxLabel')}</span><span className="font-semibold text-slate-800">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>{t('checkout.shipping')}</span><span className="font-bold text-emerald-600">{t('checkout.free')}</span>
                  </div>
                </div>
                <div className="border-t border-slate-100 mt-4 pt-4 flex justify-between items-center">
                  <span className="font-black text-slate-900 text-lg">{t('checkout.total')}</span>
                  <span className="font-black text-indigo-600 text-2xl">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
