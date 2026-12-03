import React, { useState, useEffect, useRef } from 'react';
import { Globe, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';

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

/**
 * Language switcher supporting both desktop dropdown and mobile grid layouts.
 */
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
      <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-3 gap-2">
        {LANGUAGES.map((lang) => {
          const isSelected = currentLang === lang.code;
          return (
            <button
              key={lang.code}
              type="button"
              onClick={() => selectLanguage(lang.code)}
              className={`py-2 px-2 text-xs rounded-xl font-bold border transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-indigo-50 text-indigo-600 border-indigo-200'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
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
        className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700 hover:bg-gray-100 transition-colors"
      >
        <Globe size={16} className="text-gray-500" />
        <span className="font-bold">{currentLang.toUpperCase()}</span>
        <ChevronDown size={14} className="text-gray-500" />
      </button>

      {isOpen && (
        <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg p-1 z-50">
          <div className="flex flex-col gap-1">
            {LANGUAGES.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => selectLanguage(lang.code)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors cursor-pointer ${
                    isSelected ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 font-bold">{lang.short}</span>
                    <span>{lang.label}</span>
                  </span>
                  {isSelected && <Check size={16} className="text-indigo-600" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
