import React from 'react';
import { NavLink } from 'react-router-dom';
import { Store, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, getIconStyle } from '../ui';
import LanguageSwitcher from './LanguageSwitcher';

const getMobileNavTabClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-2 rounded-lg text-sm ${
    isActive
      ? 'bg-primary-50 text-primary-600 font-bold'
      : 'text-neutral-700 hover:bg-neutral-100'
  }`;

export default function MobileNavDrawer({ user, onClose }) {
  const { t } = useTranslation();

  return (
    <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-3 flex flex-col gap-2">
      <NavLink to="/" end onClick={onClose} className={getMobileNavTabClass}>
        <Store className={getIconStyle('md')} />
        <span>{t('footer.marketplace')}</span>
      </NavLink>

      <NavLink to="/profile" onClick={onClose} className={getMobileNavTabClass}>
        <Avatar size="xs" src={user?.avatarUrl} alt={t('navbar.myProfile')} />
        <span>{t('navbar.myProfile')}</span>
      </NavLink>

      {user && (
        <NavLink to="/friends" onClick={onClose} className={getMobileNavTabClass}>
          <Users className={getIconStyle('md')} />
          <span>{t('navbar.friends')}</span>
        </NavLink>
      )}

      <LanguageSwitcher variant="grid" onSelect={onClose} />
    </div>
  );
}