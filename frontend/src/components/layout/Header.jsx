import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Store, Globe, Menu, X, User, LogOut, MessageSquare, ChevronDown, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth, isDefaultAvatar } from '../../context';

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
    `flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-600 hover:text-gray-999 hover:bg-gray-100' }`;

  const getMobileNavTabClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm ${isActive ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-700 hover:bg-gray-100' }`;

  return (
    <header className="sticky top-0 z-100 bg-white border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-gray-900">
            <Store className="w-6 h-6 text-blue-600" />
            <span>CampusCart</span>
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
                className="flex items-center gap-2 px-3 py-1.5 border border-gray-300 rounded-xl text-sm text-gray-700 hover:bg-gray-100"
              >
                <Globe size={16} className="text-gray-500" />
                <span className="font-bold">{currentLang.toUpperCase()}</span>
                <ChevronDown size={14} className="text-gray-500" />
              </button>

              {isLangOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white border border-gray-200 rounded-xl shadow-lg p-1 z-50">
                  <div className="flex flex-col gap-1">
                    {languages.map((lang) => {
                      const isSelected = currentLang === lang.code;
                      return (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => selectLanguage(lang.code)}
                          className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg ${isSelected ? 'bg-blue-50 text-blue-600 font-bold' : 'text-gray-700 hover:bg-gray-100' }`} >
                          <span className="flex items-center gap-2">
                            <span className="text-xs text-gray-400 font-bold">{lang.short}</span>
                            <span>{lang.label}</span>
                          </span>
                          {isSelected && <Check size={16} className="text-blue-600" />}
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
                  <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 font-bold flex items-center justify-center text-sm overflow-hidden border border-slate-200">
                    {(user.avatarUrl || user.avatar) && !isDefaultAvatar(user.avatarUrl || user.avatar) ? (
                      <img src={user.avatarUrl || user.avatar} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <User size={16} className="text-slate-500" />
                    )}
                  </div>
                </Link>
                <button
                  onClick={logout}
                  className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                  title={t('navbar.signOut')}
                >
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/signin"
                  className="px-3 py-1.5 text-sm font-bold text-gray-700 hover:text-blue-600 hover:bg-gray-100 rounded-lg"
                >
                  {t('navbar.signIn')}
                </Link>
                <Link
                  to="/signup"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-3.5 py-1.5 rounded-lg"
                >
                  {t('navbar.signUp')}
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 py-3 flex flex-col gap-2">
          <NavLink to="/marketplace" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            <Store size={18} />
            <span>{t('footer.marketplace')}</span>
          </NavLink>

          <NavLink to="/messages" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            <MessageSquare size={18} />
            <span>{t('navbar.messages')}</span>
          </NavLink>

          <NavLink to="/profile" onClick={() => setIsMenuOpen(false)} className={getMobileNavTabClass}>
            {(user?.avatarUrl || user?.avatar) && !isDefaultAvatar(user.avatarUrl || user.avatar) ? (
              <div className="w-5 h-5 rounded-full overflow-hidden">
                <img src={user.avatarUrl || user.avatar} alt="Profile" className="w-full h-full object-cover" />
              </div>
            ) : (
              <User size={18} />
            )}
            <span>{t('navbar.myProfile')}</span>
          </NavLink>

          {/* Mobile Languages */}
          <div className="pt-3 mt-2 border-t border-gray-200 grid grid-cols-3 gap-2">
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
                  className={`py-2 px-2 text-xs rounded-lg font-bold border ${isSelected
                    ? 'bg-blue-50 text-blue-600 border-blue-200'
                    : 'bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100'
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
