import React from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Settings, LogOut, Pencil } from 'lucide-react';
import { Avatar, Button, Card } from '../../components/ui';
import FriendActionButton from './FriendActionButton';




export default function ProfileHeaderCard({
  profileUser,
  isOwnProfile,
  currentUser,
  targetUserId,
  onEditProfile,
  onOpenSettings,
  onLogout,
}) {
  const { t } = useTranslation();
  const displayName = `${profileUser.firstName} ${profileUser.lastName}`.trim();

  return (
    <Card className="flex flex-col sm:flex-row items-center gap-6">
      <div className="shrink-0">
        <Avatar
          size="2xl"
          src={profileUser.avatarUrl}
          alt={displayName}
          isOnline={isOwnProfile || Boolean(profileUser.isOnline)}
        />
      </div>

      <div className="flex-1 text-center sm:text-left rtl:sm:text-right">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{displayName}</h1>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-500 mt-2 sm:justify-start">
          {profileUser.username && <span>@{profileUser.username}</span>}
          {isOwnProfile && profileUser.email && (
            <span className="flex items-center gap-2">
              <Mail size={14} className="text-slate-400" /> {profileUser.email}
            </span>
          )}
          {profileUser.phone && (
            <span className="flex items-center gap-2">
              <Phone size={14} className="text-slate-400" /> {profileUser.phone}
            </span>
          )}
        </div>

      </div>

      {isOwnProfile ? (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={<Pencil size={14} />}
            onClick={onEditProfile}
            className="bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-600 font-bold"
          >
            {t('profile.editProfile')}
          </Button>

          <Button
            variant="outline"
            size="icon"
            icon={<Settings size={18} />}
            onClick={onOpenSettings}
            title={t('profile.accountSettings')}
          />

          <Button
            variant="outline"
            size="icon"
            icon={<LogOut size={18} />}
            onClick={onLogout}
            className="hover:bg-red-50 text-red-600 hover:border-red-200"
            title={t('profile.logOut')}
          />
        </div>
      ) : (
        <FriendActionButton targetUserId={profileUser.id} currentUser={currentUser} />
      )}
    </Card>
  );
}