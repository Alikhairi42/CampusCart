import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getIconStyle } from '../ui';

const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'fr', label: 'Français', short: 'FR' },
  { code: 'ar', label: 'العربية', short: 'AR' },
];

const resolveCurrentLang = (lang) => {
  if (lang?.startsWith('ar')) return 'ar';
  if (lang?.startsWith('fr')) return 'fr';
  return 'en';
};


export default function LanguageSwitcher({ variant = 'dropdown', onSelect }) {
  const { i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const currentLang = resolveCurrentLang(i18n.language);

  useEffect(() => {
    if (variant !== 'dropdown') return;
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [variant]);

  const selectLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsOpen(false);
    onSelect?.(code);
  };

  if (variant === 'grid') {
    return (
      <div className="pt-3 mt-2 border-t border-neutral-200 grid grid-cols-3 gap-2">
        {LANGUAGES.map((lang) => {
          const isSelected = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => selectLanguage(lang.code)}
              className={`py-2 px-2 text-xs rounded-xl font-bold border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-primary-50 text-primary-600 border-primary-200'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              {lang.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="hidden sm:block relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 border border-neutral-300 rounded-xl text-sm text-neutral-700 hover:bg-neutral-100 transition-colors"
      >
        <Globe className={getIconStyle('sm', 'neutral')} />
        <span className="font-bold">{currentLang.toUpperCase()}</span>
        <ChevronDown className={getIconStyle('xs', 'neutral')} />
      </button>

      {isOpen && (
        <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-36 bg-white border border-neutral-200 rounded-xl shadow-lg p-1 z-50">
          <div className="flex flex-col gap-1">
            {LANGUAGES.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => selectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer ${
                    isSelected ? 'bg-primary-50 text-primary-600 font-bold' : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-xs text-neutral-400 font-bold">{lang.short}</span>
                    <span>{lang.label}</span>
                  </span>
                  {isSelected && <Check className={getIconStyle('sm', 'primary')} />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
