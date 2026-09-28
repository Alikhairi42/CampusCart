import React from 'react';
import { TrendingUp, Globe2, Zap } from 'lucide-react';

export default function Features() {
  const features = [
    {
      icon: <Globe2 size={32} className="text-blue-500" />,
      title: 'Global Reach, Local Feel',
      description: 'Connect with millions of buyers and sellers worldwide without language or currency barriers. We handle the complexity so you can focus on growth.',
      color: 'bg-blue-50'
    },
    {
      icon: <TrendingUp size={32} className="text-emerald-500" />,
      title: 'Limitless Growth',
      description: 'Whether you are buying in bulk or scaling your retail empire, our algorithms match you with the most profitable opportunities instantly.',
      color: 'bg-emerald-50'
    },
    {
      icon: <Zap size={32} className="text-amber-500" />,
      title: 'Lightning Fast Operations',
      description: 'From one-click checkout to automated inventory sync, our platform is designed to save you hours of manual work every single day.',
      color: 'bg-amber-50'
    }
  ];

  return (
    <div className="w-full py-24 px-6 sm:px-40 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-blue-500 font-semibold tracking-widest uppercase text-sm mb-3">Why Choose Us</h2>
          <h3 className="text-4xl font-bold text-slate-900 mb-6">Built for those who want more.</h3>
          <p className="text-slate-500 text-lg max-w-2xl mx-auto">
            Stop struggling with fragmented tools. We bring everything you need to buy smarter and sell faster under one unified platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {features.map((feature, idx) => (
            <div key={idx} className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-shadow duration-300 group">
              <div className={`w-16 h-16 ${feature.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-300`}>
                {feature.icon}
              </div>
              <h4 className="text-xl font-bold text-slate-900 mb-4">{feature.title}</h4>
              <p className="text-slate-500 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
