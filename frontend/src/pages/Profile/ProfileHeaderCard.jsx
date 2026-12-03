import React from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, Settings, LogOut, Pencil, MapPin, CheckCircle } from 'lucide-react';
import { Avatar, Badge, Button, Card } from '../../components/ui';
import FriendActionButton from './FriendActionButton';

/**
 * Profile summary header showing user avatar, metadata, bio, and owner/visitor actions.
 */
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
  const displayName =
    `${profileUser.firstName || ''} ${profileUser.lastName || ''}`.trim() || profileUser.username || '';

  return (
    <Card className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
      <div className="shrink-0">
        <Avatar
          size="2xl"
          src={profileUser.avatarUrl}
          alt={displayName}
          isOnline={!isOwnProfile ? Boolean(profileUser.isOnline) : undefined}
        />
      </div>

      <div className="flex-grow text-center sm:text-left rtl:sm:text-right">
        <div className="flex items-center justify-center sm:justify-start gap-2">
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">{displayName}</h1>
          {!isOwnProfile && <CheckCircle size={18} className="text-indigo-600 shrink-0" />}
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-slate-500 mt-2">
          {isOwnProfile && profileUser.email && (
            <span className="flex items-center gap-1.5">
              <Mail size={14} className="text-slate-400" /> {profileUser.email}
            </span>
          )}
          {isOwnProfile && profileUser.phone && (
            <span className="flex items-center gap-1.5">
              <Phone size={14} className="text-slate-400" /> {profileUser.phone}
            </span>
          )}
          {!isOwnProfile && profileUser.username && (
            <span className="font-medium">@{profileUser.username}</span>
          )}
          {profileUser.campus && (
            <span className="flex items-center gap-1.5">
              <MapPin size={14} className="text-slate-400" />{' '}
              {t(`campuses.${profileUser.campus.toLowerCase()}`, profileUser.campus)}
            </span>
          )}
          {!isOwnProfile && typeof profileUser.isOnline === 'boolean' && (
            <Badge
              variant={profileUser.isOnline ? 'success' : 'neutral'}
              size="sm"
              className="py-0.5 px-2"
            >
              {profileUser.isOnline ? t('profile.online') : t('profile.offline')}
            </Badge>
          )}
        </div>

        {profileUser.bio && (
          <p className="text-sm text-slate-600 mt-2 text-center sm:text-left rtl:sm:text-right">
            {profileUser.bio}
          </p>
        )}
      </div>

      {isOwnProfile ? (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={<Pencil size={14} />}
            onClick={onEditProfile}
            className="bg-indigo-50 border-indigo-100 hover:bg-indigo-100 text-indigo-600 font-bold"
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
            className="hover:bg-rose-50 text-rose-500 hover:border-rose-200"
            title={t('profile.logOut')}
          />
        </div>
      ) : (
        <FriendActionButton targetUserId={profileUser.id || targetUserId} currentUser={currentUser} />
      )}
    </Card>
  );
}
