import React from 'react';
import { Users, UserPlus, UserCheck, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, EmptyState, getIconStyle } from '../../components/ui';
import useFriendRequests from './useFriendRequests';
import FriendListItem from './FriendListItem';

function PanelSection({ icon, title, count, highlightCount = false, emptyMessage, isEmpty, className = '', children }) {
  return (
    <section className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
        <h2 className="flex items-center gap-2 text-sm font-bold text-neutral-900">
          {icon}
          <span>{title}</span>
        </h2>
        {count !== undefined && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              highlightCount ? 'bg-primary-600 text-white' : 'bg-primary-50 text-primary-600'
            }`}
          >
            {count}
          </span>
        )}
      </div>

      {isEmpty ? (
        <EmptyState message={emptyMessage} card={false} />
      ) : (
        <div className="flex flex-col gap-3 max-h-96 overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1">{children}</div>
      )}
    </section>
  );
}

export default function FriendsPanel({ friends = [], onToggleFriend, onFriendAccepted }) {
  const { t } = useTranslation();
  const { requests, handleAccept, handleDecline } = useFriendRequests(onFriendAccepted);

  return (
    <Card className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <PanelSection
        icon={<Users className={getIconStyle('sm', 'primary')} />}
        title={t('profile.friends')}
        count={friends.length}
        isEmpty={friends.length === 0}
        emptyMessage={t('profile.noFriends')}
      >
        {friends.map((friend) => {
          const isFriend = friend.isFriend !== false;
          return (
            <FriendListItem
              key={friend.id}
              user={friend}
              actions={
                <Button
                  type="button"
                  variant={isFriend ? 'outline' : 'primary'}
                  size="sm"
                  icon={
                    isFriend ? (
                      <UserCheck className={getIconStyle('xs')} />
                    ) : (
                      <UserPlus className={getIconStyle('xs')} />
                    )
                  }
                  onClick={() => onToggleFriend?.(friend.id)}
                  className="text-xs font-bold cursor-pointer px-3 py-1"
                >
                  {isFriend ? t('profile.friend') : t('profile.addFriend')}
                </Button>
              }
            />
          );
        })}
      </PanelSection>

      <PanelSection
        icon={<UserPlus className={getIconStyle('sm', 'primary')} />}
        title={t('profile.friendRequests')}
        count={requests.length > 0 ? requests.length : undefined}
        highlightCount
        isEmpty={requests.length === 0}
        emptyMessage={t('profile.noFriendRequests')}
        className="md:border-l md:rtl:border-l-0 md:rtl:border-r md:border-neutral-100 md:pl-6 md:rtl:pl-0 md:rtl:pr-6"
      >
        {requests.map((reqUser) => (
          <FriendListItem
            key={reqUser.id}
            user={reqUser}
            actions={
              <>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  icon={<Check className={getIconStyle('xs')} />}
                  onClick={() => handleAccept(reqUser)}
                  className="text-xs font-bold cursor-pointer px-3 py-1 bg-success-600 hover:bg-success-700 text-white"
                >
                  {t('profile.accept')}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  icon={<X className={getIconStyle('xs')} />}
                  onClick={() => handleDecline(reqUser)}
                  className="text-xs font-bold cursor-pointer px-2 py-1 text-neutral-500 hover:text-danger-600 hover:bg-danger-50"
                >
                  {t('profile.decline')}
                </Button>
              </>
            }
          />
        ))}
      </PanelSection>
    </Card>
  );
}