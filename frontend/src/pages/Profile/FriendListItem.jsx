import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Avatar } from '../../components/ui';



export default function FriendListItem({ user, actions }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const displayName =
    user.firstName && user.lastName
      ? `${user.firstName} ${user.lastName}`
      : user.username || t('profile.defaultName');

  const openProfile = () => navigate(`/profile/${user.id}`);

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl border border-slate-200 gap-3">
      <div
        role="button"
        tabIndex={0}
        onClick={openProfile}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') openProfile();
        }}
        className="flex items-center gap-3 cursor-pointer group min-w-0 flex-1"
      >
        <Avatar
          size="md"
          src={user.avatarUrl}
          alt={displayName}
          isOnline={user.isOnline}
          className="rounded-full shadow-sm shrink-0"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600">
            {displayName}
          </h3>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            {user.username && <span className="truncate">@{user.username}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
        {actions}
      </div>
    </div>
  );
}