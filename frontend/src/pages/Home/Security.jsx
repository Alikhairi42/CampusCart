import React from 'react';
import { ShieldCheck, Lock, Fingerprint } from 'lucide-react';

export default function Security() {
  return (
    <div className="w-full py-24 px-6 sm:px-40 bg-[#13233f] relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-emerald-400 font-semibold tracking-widest uppercase text-sm mb-3">Military-Grade Security</h2>
        <h3 className="text-4xl font-bold text-white mb-6">Trust is our most valuable currency.</h3>
        <p className="text-blue-100/70 text-lg max-w-2xl mx-auto mb-16">
          Every transaction, message, and piece of data is protected by state-of-the-art encryption. We built a fortress so you can trade with absolute peace of mind.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-[#1f375f]/50 border border-white/10 p-10 rounded-3xl backdrop-blur-sm hover:bg-[#1f375f] transition-colors duration-300">
            <div className="w-16 h-16 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck size={32} />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Buyer Protection</h4>
            <p className="text-blue-100/60 leading-relaxed">
              Your money is held safely until you confirm you&apos;ve received your order exactly as described. Zero risk for buyers.
            </p>
          </div>

          <div className="bg-[#1f375f]/50 border border-white/10 p-10 rounded-3xl backdrop-blur-sm hover:bg-[#1f375f] transition-colors duration-300">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Lock size={32} />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">End-to-End Encryption</h4>
            <p className="text-blue-100/60 leading-relaxed">
              All personal data and payment information is encrypted using AES-256 standards. Your secrets stay yours.
            </p>
          </div>

          <div className="bg-[#1f375f]/50 border border-white/10 p-10 rounded-3xl backdrop-blur-sm hover:bg-[#1f375f] transition-colors duration-300">
            <div className="w-16 h-16 bg-purple-500/20 text-purple-400 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Fingerprint size={32} />
            </div>
            <h4 className="text-xl font-bold text-white mb-3">Verified Sellers</h4>
            <p className="text-blue-100/60 leading-relaxed">
              We strictly vet every merchant on our platform through multi-step identity verification to ensure absolute authenticity.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
