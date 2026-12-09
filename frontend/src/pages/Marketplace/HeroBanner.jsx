import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus } from 'lucide-react';
import { Button, Badge, getIconStyle } from '../../components/ui';


export default function HeroBanner({ isAuthenticated }) {
  const { t } = useTranslation();

  return (
    <div className="w-full relative bg-neutral-900 border-b border-neutral-800 overflow-hidden flex items-center min-h-64 md:min-h-72">
      <img
        src="/hero-bg.svg"
        alt={t('home.title')}
        className="absolute inset-0 w-full h-full object-cover object-right rtl:object-left pointer-events-none"
      />

      <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-neutral-900/80 to-transparent md:hidden pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12">
        <div className="max-w-xl flex flex-col items-start text-start">
          <Badge
            pill
            className="bg-warning-500/20 text-warning-300 border border-warning-500/40 mb-3 px-3 py-1 text-xs font-bold flex items-center gap-2"
          >
            <span className="w-2 h-2 rounded-full bg-warning-400" />
            {t('home.heroBadge')}
          </Badge>

          <h1 className="text-2xl md:text-4xl font-bold text-white mb-3">
            {t('home.heroTitle')}
          </h1>

          <p className="text-neutral-300 text-sm md:text-base max-w-lg mb-6">
            {t('home.subtitle')}
          </p>

          <Link to={isAuthenticated ? '/profile' : '/signin'}>
            <Button
              variant="orange"
              size="md"
              icon={<Plus className={getIconStyle('sm')} strokeWidth={2.5} />}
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