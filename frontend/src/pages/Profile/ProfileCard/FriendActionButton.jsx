import React from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, UserCheck, UserX, Check, X } from 'lucide-react';
import { Button, FormError, getIconStyle } from '../../../components/ui';
import useFriendshipStatus from './useFriendshipStatus';



export default function FriendActionButton({ targetUserId, currentUser }) {
  const { t } = useTranslation();
  const {
    friendStatus,
    friendChecking,
    friendLoading,
    friendError,
    handleToggleFriend,
    handleRespondRequest,
  } = useFriendshipStatus({ targetUserId, currentUser });

  const buttonConfig = {
    friend: { variant: 'secondary', icon: <UserCheck className={getIconStyle('sm')} />, label: t('profile.friend') },
    pending: { variant: 'outline', icon: <UserX className={getIconStyle('sm')} />, label: t('profile.cancelRequest') },
    none: { variant: 'primary', icon: <UserPlus className={getIconStyle('sm')} />, label: t('profile.addFriend') },
  }[friendStatus];

  const isDisabled = friendLoading || friendChecking;

  return (
    <div className="flex flex-col items-center sm:items-end gap-2 shrink-0">
      {friendStatus === 'incoming' ? (
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={<Check className={getIconStyle('sm')} />}
            onClick={() => handleRespondRequest('accept')}
            disabled={isDisabled}
            className="font-bold cursor-pointer bg-success-600 hover:bg-success-700"
          >
            {t('profile.accept')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<X className={getIconStyle('sm')} />}
            onClick={() => handleRespondRequest('decline')}
            disabled={isDisabled}
            className="font-bold cursor-pointer text-danger-600 hover:bg-danger-50"
          >
            {t('profile.decline')}
          </Button>
        </div>
      ) : (
        <Button
          variant={buttonConfig.variant}
          size="sm"
          icon={buttonConfig.icon}
          onClick={handleToggleFriend}
          disabled={isDisabled}
          className="font-bold cursor-pointer"
        >
          {buttonConfig.label}
        </Button>
      )}
      <FormError message={friendError} align="center" />
    </div>
  );
}