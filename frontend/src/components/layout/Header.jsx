import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Store, Globe, Menu, X, User, LogOut, MessageSquare, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { Avatar, Button } from '../ui';

export default function Header() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const langRef = useRef(null);

  const languages = [
    { code: 'en', label: 'English', short: 'EN' },
    { code: 'fr', label: 'Français', short: 'FR' },
    { code: 'ar', label: 'العربية', short: 'AR' },
  ];

  let currentLang = 'en';
  if (i18n.language?.startsWith('ar')) {
    currentLang = 'ar';
  } else if (i18n.language?.startsWith('fr')) {
    currentLang = 'fr';
  }

  const selectLanguage = (code) => {
    i18n.changeLanguage(code);
    setIsLangOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNavTabClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition-colors ${
      isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  const getMobileNavTabClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors ${
      isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-700 hover:bg-slate-100'
    }`;

  return (
    <header className="sticky top-0 z-100 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center select-none py-1">
            <img
              src="/logo-1-cart-cap.svg"
              alt="CampusCart"
              className="h-10 sm:h-11 md:h-12 w-auto object-contain transition-transform hover:scale-102"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <NavLink to="/marketplace" className={getNavTabClass}>
              <Store size={18} />
              <span>{t('footer.marketplace')}</span>
            </NavLink>

            <NavLink to="/messages" className={getNavTabClass}>
              <MessageSquare size={18} />
              <span>{t('navbar.messages')}</span>
            </NavLink>

            <NavLink to="/profile" className={getNavTabClass}>
              <User size={18} />
              <span>{t('navbar.myProfile')}</span>
            </NavLink>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-3">

            {/* Language Switcher */}
            <div className="hidden sm:block relative" ref={langRef}>
              <button
                type="button"
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <Globe size={16} className="text-gray-500" />
                <span className="font-bold">{currentLang.toUpperCase()}</span>
                <ChevronDown size={14} className="text-gray-500" />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 rtl:right-auto rtl:left-0 mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg p-1 z-50">
                  <div className="flex flex-col gap-1">
                    {languages.map((lang) => {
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

            {/* Auth / Profile */}
            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="flex items-center">
                  <Avatar size="sm" src={user?.avatarUrl} alt="Profile" />
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                  title={t('navbar.signOut')}
                >
                  <LogOut size={18} />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/signin">
                  <Button variant="ghost" size="sm">
                    {t('navbar.signIn')}
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="primary" size="sm">
                    {t('navbar.signUp')}
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-slate-600"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </Button>

          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2">
          <NavLink to="/marketplace" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            <Store size={18} />
            <span>{t('footer.marketplace')}</span>
          </NavLink>

          <NavLink to="/messages" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            <MessageSquare size={18} />
            <span>{t('navbar.messages')}</span>
          </NavLink>

          <NavLink to="/profile" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            <Avatar size="xs" src={user?.avatarUrl} alt="Profile" />
            <span>{t('navbar.myProfile')}</span>
          </NavLink>

          {/* Mobile Languages */}
          <div className="pt-3 mt-2 border-t border-slate-200 grid grid-cols-3 gap-2">
            {languages.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    selectLanguage(lang.code);
                    setIsMenuOpen(false);
                  }}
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
        </div>
      )}
    </header>
  );
}
