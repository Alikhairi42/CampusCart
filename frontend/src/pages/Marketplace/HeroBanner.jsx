import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Button, Badge } from '../../components/ui';


export default function HeroBanner({ isAuthenticated }) {
  const { t } = useTranslation();

  return (
    <div
      dir="ltr"
      className="w-full relative bg-slate-900 border-b border-slate-800 overflow-hidden flex items-center min-h-64 md:min-h-72"
    >
      <img
        src="/hero-bg.svg"
        alt={t('home.title')}
        className="absolute inset-0 w-full h-full object-cover object-right pointer-events-none"
      />

      <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 to-transparent md:hidden pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12">
        <div className="max-w-xl flex flex-col items-start text-left">
          <Badge
            pill
            className="bg-orange-500/20 text-orange-300 border border-orange-500/40 mb-3 px-3 py-1 text-xs font-bold flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-orange-400" />
            {t('home.heroBadge')}
          </Badge>

          <h1
            dir="auto"
            className="text-2xl md:text-4xl font-bold text-white mb-3"
          >
            {t('home.heroTitle')}
          </h1>

          <p
            dir="auto"
            className="text-slate-300 text-sm md:text-base max-w-lg mb-6"
          >
            {t('home.subtitle')}
          </p>

          <Link to={isAuthenticated ? '/profile' : '/signin'}>
            <Button
              variant="orange"
              size="md"
              icon={<Plus size={18} strokeWidth={2.5} />}
              className="font-bold text-base px-6 py-3 rounded-xl shadow-md hover:opacity-90"
            >
              <span>{t('home.sell')}</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}