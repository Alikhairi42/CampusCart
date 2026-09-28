import React from 'react';
import { ArrowUpRight, Package, Star, Check } from 'lucide-react';

export default function HeroRight() {

  return (
    <div className="w-full xl:w-1/2 relative h-[500px] mt-16 xl:mt-0 flex items-center justify-center">

      {/* ═══ SELLER CARD ═══ */}
      <div className="absolute top-0 xl:left-16 left-4 w-72 h-[26rem] bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[3rem] rounded-tl-none p-7 flex flex-col z-10 sync-glow-border-green">
        <p className="text-blue-200 text-[11px] uppercase tracking-widest mb-2">Your earnings</p>
        <h3 className="text-[2.2rem] font-extrabold text-white leading-none mb-1">$24,580</h3>
        <div className="flex items-center gap-1 mb-6">
          <ArrowUpRight size={14} className="text-emerald-400" />
          <span className="text-emerald-400 text-xs font-medium">+24.5% vs last month</span>
        </div>

        {/* Line chart — gray until green strip arrives */}
        <div className="h-20 mb-6 sync-glow-green">
          <svg viewBox="0 0 260 80" className="w-full h-full" preserveAspectRatio="none">
            <defs>
              <linearGradient id="fill1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#34d399" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0,65 Q30,60 65,52 T130,38 T195,22 T260,12 L260,80 L0,80 Z" fill="url(#fill1)" />
            <path d="M0,65 Q30,60 65,52 T130,38 T195,22 T260,12" fill="none" strokeWidth="2" />
          </svg>
        </div>

        <div className="mt-auto space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">Today</span>
            <span className="text-white text-sm font-semibold">+$340</span>
          </div>
          <div className="w-full h-px bg-white/5" />
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">Yesterday</span>
            <span className="text-white text-sm font-semibold">+$1,120</span>
          </div>
          <div className="w-full h-px bg-white/5" />
          <div className="flex items-center justify-between">
            <span className="text-gray-500 text-xs">This week</span>
            <span className="text-white text-sm font-semibold">+$4,750</span>
          </div>
        </div>
      </div>

      {/* ═══ BUYER CARD ═══ */}
      <div className="absolute top-44 xl:right-16 right-4 w-72 h-[26rem] bg-white/10 backdrop-blur-xl border border-white/20 shadow-2xl rounded-[3rem] rounded-tl-none p-7 flex flex-col z-20 sync-glow-border-blue">
        <p className="text-blue-200 text-[11px] uppercase tracking-widest mb-4">Top rated product</p>

        {/* Product box — glows blue when blue strip arrives */}
        <div className="w-full h-28 bg-white/5 rounded-2xl rounded-tl-none mb-4 flex items-center justify-center border border-white/5 sync-glow-blue">
          <Package size={36} />
        </div>

        <p className="text-white font-bold text-sm mb-1">Premium Wireless Headphones</p>
        <p className="text-gray-500 text-xs mb-3">Electronics · Audio</p>

        <div className="flex items-center gap-2 mb-5">
          <div className="flex gap-0.5 text-yellow-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={13} fill="currentColor" />
            ))}
          </div>
          <span className="text-gray-500 text-xs">4.9 · 2.4k reviews</span>
        </div>

        <div className="mt-auto space-y-3">
          {['Verified quality', 'Free returns', 'Best price guarantee'].map((text) => (
            <div key={text} className="flex items-center gap-2.5">
              <Check size={14} className="text-blue-400" />
              <span className="text-gray-400 text-xs">{text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ Frame + strips ═══ */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[40%] w-80 h-[28rem] z-0 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 320 448" fill="none">

          {/* Dim dashed border */}
          <rect x="2" y="2" width="316" height="444" rx="24" ry="24"
            stroke="rgba(255,255,255,0.15)" strokeWidth="2" strokeDasharray="8 6" />

          {/* Green strip — CSS animation, pathLength="100" on a <path> */}
          <path
            d="M26,2 L294,2 A24,24 0 0,1 318,26 L318,422 A24,24 0 0,1 294,446 L26,446 A24,24 0 0,1 2,422 L2,26 A24,24 0 0,1 26,2 Z"
            className="strip-green"
            pathLength="100"
            stroke="#34d399" strokeWidth="3"
            strokeDasharray="4 96"
            fill="none" opacity="0.95"
            style={{ filter: 'drop-shadow(0 0 6px rgba(52,211,153,0.8))' }}
          />

          {/* Blue strip — CSS animation, pathLength="100" on a <path> */}
          <path
            d="M26,2 L294,2 A24,24 0 0,1 318,26 L318,422 A24,24 0 0,1 294,446 L26,446 A24,24 0 0,1 2,422 L2,26 A24,24 0 0,1 26,2 Z"
            className="strip-blue"
            pathLength="100"
            stroke="#60a5fa" strokeWidth="3"
            strokeDasharray="4 96"
            fill="none" opacity="0.95"
            style={{ filter: 'drop-shadow(0 0 6px rgba(96,165,250,0.8))' }}
          />
        </svg>
      </div>

    </div>
  );
}
