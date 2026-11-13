import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, Ban } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, EmptyState } from '../../components/ui';

export default function ProfileFriends({
  friends = [],
  loading = false,
  onToggleFriend,
  onToggleFollow,
  onToggleBlock,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const handleFriendAction = onToggleFriend || onToggleFollow;

  return (
    <Card className="h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="text-indigo-600" size={18} />
            <span>{t('profile.friends', 'Friends')}</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            {friends.length} {t('profile.friendsCount', 'friends')}
          </p>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-8 text-center text-xs text-slate-400">
          {t('common.loading', 'Loading...')}
        </div>
      )}

      {/* Friends list or Empty state */}
      {!loading && friends.length > 0 ? (
        <div className="flex flex-col gap-2.5 max-h-[620px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
          {friends.map((friend) => {
            const friendName =
              friend.firstName && friend.lastName
                ? `${friend.firstName} ${friend.lastName}`
                : friend.username || 'Student';
            const isFriend = friend.isFriend !== false;
            const isBlocked = friend.isBlocked === true;

            return (
              <div
                key={friend.id}
                className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between p-3 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 gap-2.5 transition-all"
              >
                {/* Friend Info (click to view profile) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => navigate(`/profile/${friend.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      navigate(`/profile/${friend.id}`);
                    }
                  }}
                  className="flex items-center gap-2.5 cursor-pointer group min-w-0 flex-1 select-none"
                >
                  <Avatar
                    size="md"
                    src={friend.avatarUrl}
                    alt={friendName}
                    isOnline={friend.isOnline}
                    className="rounded-full shadow-xs shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                      {friendName}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      {friend.username && <span className="truncate">@{friend.username}</span>}
                    </div>
                  </div>
                </div>

                {/* Action Buttons: Friend/Add Friend & Block/Unblock */}
                <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto lg:self-end xl:self-auto">
                  {/* Friend / Add Friend Toggle */}
                  <Button
                    type="button"
                    variant={isFriend ? 'outline' : 'primary'}
                    size="sm"
                    icon={isFriend ? <UserCheck size={13} /> : <UserPlus size={13} />}
                    onClick={() => handleFriendAction && handleFriendAction(friend.id)}
                    className="text-xs font-bold cursor-pointer px-2.5 py-1"
                  >
                    {isFriend ? t('profile.friend', 'Friend') : t('profile.addFriend', 'Add Friend')}
                  </Button>

                  {/* Block / Unblock Toggle */}
                  <Button
                    type="button"
                    variant={isBlocked ? 'secondary' : 'danger'}
                    size="sm"
                    icon={<Ban size={13} />}
                    onClick={() => onToggleBlock && onToggleBlock(friend.id)}
                    className="text-xs font-bold cursor-pointer px-2.5 py-1"
                  >
                    {isBlocked ? t('profile.unblock', 'Unblock') : t('profile.block', 'Block')}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !loading && (
          <EmptyState
            message={t('profile.noFriends', 'You do not have any friends yet.')}
            card={false}
          />
        )
      )}
    </Card>
  );
}
