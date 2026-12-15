import React from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, Phone, MapPin, Settings, Pencil } from 'lucide-react';
import { Avatar, Button, Card, getIconStyle } from '../../../components/ui';
import FriendActionButton from './FriendActionButton';


export default function ProfileHeaderCard({
  profileUser,
  isOwnProfile,
  currentUser,
  onEditProfile,
  onOpenSettings,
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
          <h1 className="text-xl sm:text-2xl font-bold text-neutral-900">{displayName}</h1>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-neutral-500 mt-2 sm:justify-start">
          {profileUser.username && <span>@{profileUser.username}</span>}
          {isOwnProfile && profileUser.email && (
            <span className="flex items-center gap-2">
              <Mail className={getIconStyle('xs', 'muted')} /> {profileUser.email}
            </span>
          )}
          {profileUser.phone && (
            <span className="flex items-center gap-2">
              <Phone className={getIconStyle('xs', 'muted')} /> {profileUser.phone}
            </span>
          )}
          {profileUser.campus && (
            <span className="flex items-center gap-2">
              <MapPin className={getIconStyle('xs', 'muted')} />
              {t(`campuses.${profileUser.campus.toLowerCase()}`)}
            </span>
          )}
        </div>

      </div>

      {isOwnProfile ? (
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="sm"
            icon={<Pencil className={getIconStyle('xs')} />}
            onClick={onEditProfile}
            className="bg-primary-50 border-primary-200 hover:bg-primary-100 text-primary-600 font-bold"
          >
            {t('profile.editProfile')}
          </Button>

          <Button
            variant="outline"
            size="icon"
            icon={<Settings className={getIconStyle('md')} />}
            onClick={onOpenSettings}
            title={t('profile.accountSettings')}
          />
        </div>
      ) : (
        <FriendActionButton targetUserId={profileUser.id} currentUser={currentUser} />
      )}
    </Card>
  );
}