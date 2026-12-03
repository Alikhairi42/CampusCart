import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Button, Badge } from '../../components/ui';

/**
 * Marketplace hero banner with background illustration and primary Sell CTA.
 */
export default function HeroBanner({ isAuthenticated }) {
  const { t } = useTranslation();

  return (
    <div
      dir="ltr"
      className="w-full relative bg-[#0F172A] border-b border-slate-800/80 overflow-hidden flex items-center min-h-[260px] sm:min-h-[300px]"
    >
      <img
        src="/hero-bg.svg"
        alt={t('home.title')}
        className="absolute inset-0 w-full h-full object-cover object-right select-none pointer-events-none"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-[#0F172A]/85 via-[#0F172A]/45 to-transparent md:hidden pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="max-w-xl lg:max-w-2xl flex flex-col items-start text-left">
          <Badge
            pill
            className="bg-orange-500/20 text-orange-300 border border-orange-500/40 shadow-sm shadow-orange-500/25 mb-3 px-3.5 py-1 text-xs font-black tracking-wider backdrop-blur-xs flex items-center gap-1.5"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
            {t('home.heroBadge')}
          </Badge>

          <h1
            dir="auto"
            className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight leading-tight mb-2.5 drop-shadow-sm"
          >
            {t('home.heroTitle')}
          </h1>

          <p
            dir="auto"
            className="text-slate-300 text-sm sm:text-base max-w-lg mb-5 leading-relaxed"
          >
            {t('home.subtitle')}
          </p>

          <Link to={isAuthenticated ? '/profile' : '/signin'}>
            <Button
              variant="orange"
              size="md"
              icon={<Plus size={18} strokeWidth={2.75} />}
              className="font-black text-base sm:text-lg px-6 sm:px-7 py-2.5 sm:py-3 rounded-xl shadow-lg shadow-orange-500/35 hover:shadow-orange-500/50 hover:scale-105 active:scale-98 transition-all tracking-wide"
            >
              <span className="font-black tracking-wide">{t('home.sell')}</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
