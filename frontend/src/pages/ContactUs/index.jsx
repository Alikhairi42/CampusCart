import React, { useState } from 'react';
import { 
  Mail, Phone, MapPin, Send, MessageCircle, 
  CheckCircle2
} from 'lucide-react';
import StoreNavbar from '../../components/shared/StoreNavbar';

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [emailError, setEmailError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (val, isSubmit = false) => {
    if (!val) {
      if (isSubmit) {
        setEmailError('Email is required');
      } else {
        setEmailError('');
      }
      return false;
    }
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(val)) {
      setEmailError('Please enter a valid email address (e.g. name@example.com)');
      return false;
    }
    setEmailError('');
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateEmail(form.email, true)) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-20 pt-24">
      <StoreNavbar />

      {/* Hero */}
      <div className="w-full bg-gradient-to-br from-slate-900 to-slate-800 py-20 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-500/20 to-transparent pointer-events-none" />
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-bold px-4 py-1.5 rounded-full mb-6">
            <MessageCircle size={14} /> Get In Touch
          </span>
          <h1 className="text-5xl font-black text-white mb-4">Contact Us</h1>
          <p className="text-slate-400 text-xl max-w-xl mx-auto">
            We&apos;re here to help. Send us a message and we&apos;ll get back to you within 24 hours.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8 -mt-8 relative z-10">

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { icon: Mail, color: 'indigo', title: 'Email Us', info: 'support@cheepcheep.com', sub: 'We reply within 24 hours' },
            { icon: Phone, color: 'emerald', title: 'Call Us', info: '+1 (555) 234-5678', sub: 'Mon–Fri, 9am – 6pm EST' },
            { icon: MapPin, color: 'amber', title: 'Our Office', info: '42 Market Street, NYC', sub: 'New York, USA 10001' },
          ].map(item => (
            <div key={item.title} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 flex items-center gap-5">
              <div className={`w-14 h-14 rounded-2xl bg-${item.color}-50 flex items-center justify-center shrink-0`}>
                <item.icon size={24} className={`text-${item.color}-600`} />
              </div>
              <div>
                <h3 className="font-black text-slate-900">{item.title}</h3>
                <p className="font-bold text-slate-700 text-sm">{item.info}</p>
                <p className="text-xs text-slate-400">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto">
          {/* Contact Form */}
          <div className="w-full">
            <div className="bg-white rounded-[2rem] shadow-xl border border-slate-100 p-10">
              {submitted ? (
                <div className="flex flex-col items-center justify-center text-center py-16">
                  <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
                    <CheckCircle2 size={40} className="text-emerald-500" />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900 mb-3">Message Sent!</h2>
                  <p className="text-slate-500 text-lg mb-8">Thank you for reaching out. We&apos;ll get back to you within 24 hours.</p>
                  <button onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-2xl font-bold transition-colors">
                    Send Another
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-3xl font-black text-slate-900 mb-2">Send a Message</h2>
                  <p className="text-slate-500 mb-8">Fill out the form below and we&apos;ll get back to you ASAP.</p>
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          placeholder="John Doe"
                          className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Email Address</label>
                        <input
                          type="email"
                          required
                          value={form.email}
                          onChange={e => {
                            setForm({ ...form, email: e.target.value });
                            if (emailError) validateEmail(e.target.value, false);
                          }}
                          onBlur={() => validateEmail(form.email, false)}
                          placeholder="you@example.com"
                          className={`w-full border ${emailError ? 'border-red-400 focus:border-red-400' : 'border-slate-200 focus:border-indigo-400'} rounded-2xl px-5 py-3.5 text-sm focus:outline-none transition-colors`}
                        />
                        {emailError && <p className="text-red-500 text-xs font-bold mt-1.5 animate-pulse">{emailError}</p>}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Subject</label>
                      <select
                        required
                        value={form.subject}
                        onChange={e => setForm({ ...form, subject: e.target.value })}
                        className="w-full border border-slate-200 rounded-2xl px-5 py-3.5 text-sm focus:outline-none focus:border-indigo-400 transition-colors bg-white"
                      >
                        <option value="">Select a topic...</option>
                        <option>Order & Shipping</option>
                        <option>Account & Profile</option>
                        <option>Payments & Billing</option>
                        <option>Selling on Cheep_Cheep</option>
                        <option>Bug Report</option>
                        <option>Partnership</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-2">Message</label>
                      <textarea
                        required
                        rows={6}
                        value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })}
                        placeholder="Describe your issue or question in detail..."
                        className="w-full border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-indigo-400 transition-colors resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-slate-900 hover:bg-indigo-600 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all duration-300 shadow-xl shadow-slate-900/10 disabled:bg-slate-300"
                    >
                      {loading ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <><Send size={18} /> Send Message</>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
