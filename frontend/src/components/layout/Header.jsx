import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Store, Menu, X, User, Users, LogOut } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../context';
import { Avatar, Button, getIconStyle } from '../ui';
import LanguageSwitcher from './LanguageSwitcher';
import MobileNavDrawer from './MobileNavDrawer';

const getNavTabClass = ({ isActive }) =>
  `flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm transition-colors ${
    isActive ? 'bg-primary-50 text-primary-600 font-bold' : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
  }`;


export default function Header() {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center select-none py-1">
            <img
              src="/logo-1-cart-cap.svg"
              alt="CampusCart"
              className="h-10 sm:h-11 md:h-12 w-auto object-contain transition-transform hover:scale-102"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <NavLink to="/" end className={getNavTabClass}>
              <Store className={getIconStyle('md')} />
              <span>{t('footer.marketplace')}</span>
            </NavLink>

            <NavLink to="/profile" className={getNavTabClass}>
              <User className={getIconStyle('md')} />
              <span>{t('navbar.myProfile')}</span>
            </NavLink>

            {user && (
              <NavLink to="/friends" className={getNavTabClass}>
                <Users className={getIconStyle('md')} />
                <span>{t('navbar.friends')}</span>
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-3">
            <LanguageSwitcher variant="dropdown" />

            {user ? (
              <div className="flex items-center gap-2">
                <Link to="/profile" className="flex items-center">
                  <Avatar size="sm" src={user?.avatarUrl} alt={t('navbar.myProfile')} />
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={logout}
                  className="text-neutral-400 hover:text-danger-600 hover:bg-danger-50"
                  title={t('navbar.signOut')}
                >
                  <LogOut className={getIconStyle('md')} />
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

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden text-neutral-600"
            >
              {isMenuOpen ? (
                <X className={getIconStyle('md')} />
              ) : (
                <Menu className={getIconStyle('md')} />
              )}
            </Button>
          </div>
        </div>
      </div>

      {isMenuOpen && <MobileNavDrawer user={user} onClose={() => setIsMenuOpen(false)} />}
    </header>
  );
}
