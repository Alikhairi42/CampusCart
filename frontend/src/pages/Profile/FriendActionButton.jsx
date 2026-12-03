import React from 'react';
import { useTranslation } from 'react-i18next';
import { UserPlus, UserCheck, UserX, Check, X } from 'lucide-react';
import { Button, FormError } from '../../components/ui';
import useFriendshipStatus from './useFriendshipStatus';

/**
 * Renders friendship action controls when viewing another user's profile.
 */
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
    friend: { variant: 'secondary', icon: <UserCheck size={15} />, label: t('profile.friend') },
    pending: { variant: 'outline', icon: <UserX size={15} />, label: t('profile.cancelRequest') },
    none: { variant: 'primary', icon: <UserPlus size={15} />, label: t('profile.addFriend') },
  }[friendStatus] || { variant: 'primary', icon: <UserPlus size={15} />, label: t('profile.addFriend') };

  const isDisabled = friendLoading || friendChecking;

  return (
    <div className="flex flex-col items-center sm:items-end gap-1.5 shrink-0">
      {friendStatus === 'incoming' ? (
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            icon={<Check size={15} />}
            onClick={() => handleRespondRequest('accept')}
            disabled={isDisabled}
            className="font-bold cursor-pointer bg-emerald-600 hover:bg-emerald-700"
          >
            {t('profile.accept')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            icon={<X size={15} />}
            onClick={() => handleRespondRequest('decline')}
            disabled={isDisabled}
            className="font-bold cursor-pointer text-rose-600 hover:bg-rose-50"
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
