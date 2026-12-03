import React from 'react';
import { NavLink } from 'react-router-dom';
import { Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../ui';
import LanguageSwitcher from './LanguageSwitcher';

const getMobileNavTabClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm transition-colors ${
    isActive ? 'bg-indigo-50 text-indigo-600 font-bold' : 'text-slate-700 hover:bg-slate-100'
  }`;

/**
 * Collapsible mobile navigation drawer with navigation links and language picker.
 */
export default function MobileNavDrawer({ user, onClose }) {
  const { t } = useTranslation();

  return (
    <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 flex flex-col gap-2">
      <NavLink to="/" end onClick={onClose} className={getMobileNavTabClass}>
        <Store size={18} />
        <span>{t('footer.marketplace')}</span>
      </NavLink>

      <NavLink to="/profile" onClick={onClose} className={getMobileNavTabClass}>
        <Avatar size="xs" src={user?.avatarUrl} alt={t('navbar.myProfile')} />
        <span>{t('navbar.myProfile')}</span>
      </NavLink>

      <LanguageSwitcher variant="grid" onSelect={onClose} />
    </div>
  );
}
