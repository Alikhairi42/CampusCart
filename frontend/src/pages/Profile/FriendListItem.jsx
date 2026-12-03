import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../components/ui';

/**
 * Shared row item for displaying a friend or incoming friend request with custom actions.
 */
export default function FriendListItem({ user, actions }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const displayName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.username || t('profile.defaultName');

  const openProfile = () => navigate(`/profile/${user.id}`);

  return (
    <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between p-3 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 gap-2.5 transition-all">
      <div
        role="button"
        tabIndex={0}
        onClick={openProfile}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') openProfile();
        }}
        className="flex items-center gap-2.5 cursor-pointer group min-w-0 flex-1 select-none"
      >
        <Avatar
          size="md"
          src={user.avatarUrl}
          alt={displayName}
          isOnline={user.isOnline}
          className="rounded-full shadow-xs shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
            {displayName}
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {user.username && <span className="truncate">@{user.username}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto lg:self-end xl:self-auto">
        {actions}
      </div>
    </div>
  );
}
