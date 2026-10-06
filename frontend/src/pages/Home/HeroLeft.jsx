import { ShoppingBag, Store, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HeroLeft() {
  return (
    <div className="w-full xl:w-1/2 flex flex-col items-start text-white">
      {/* Small badge */}
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 mb-8 backdrop-blur-sm">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="text-sm font-semibold tracking-wide text-blue-100">The #1 Global Marketplace</span>
      </div>

      {/* Main Title */}
      <h1 className="text-5xl sm:text-7xl font-black leading-tight mb-8">
        Shop Limitless Varieties. <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Sell with Limitless Reach.</span>
      </h1>

      {/* Subtitle with the +500M */}
      <p className="text-lg sm:text-xl text-blue-100/80 leading-relaxed mb-12 max-w-2xl font-light">
        We put your products in the spotlight to generate over <strong className="text-emerald-400 font-bold text-2xl">+$500M</strong> in seller profits, while offering buyers an endless variety of everything they need.
      </p>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
        <Link to="/profile" className="flex items-center justify-center gap-2 px-6 py-4 sm:px-8 sm:py-6 rounded-full rounded-tl-none bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold transition-all hover:scale-105 shadow-[0_0_40px_rgba(52,211,153,0.4)]">
          <Store size={20} />
          Start Selling
        </Link>
        <Link to="/sellers/physical" className="flex items-center justify-center gap-2 px-6 py-4 sm:px-8 sm:py-6 rounded-full rounded-tl-none bg-blue-500 hover:bg-blue-400 text-white font-bold transition-all hover:scale-105 shadow-[0_0_40px_rgba(96,165,250,0.4)]">
          <ShoppingBag size={20} />
          Start Shopping
        </Link>
        {/* Our Story Video Button */}
        <button className="flex items-center justify-center gap-2 px-6 py-4 sm:px-8 sm:py-6 rounded-full rounded-tl-none bg-transparent hover:bg-emerald-500/10 border border-white/20 hover:border-emerald-400/50 text-white font-bold transition-all hover:scale-105 backdrop-blur-md group">
          <PlayCircle size={20} className="text-emerald-400 group-hover:scale-110 transition-transform" />
          Our Story
        </button>
      </div>
    </div>
  );
}
