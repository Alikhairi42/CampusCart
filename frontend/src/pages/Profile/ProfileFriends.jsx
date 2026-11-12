import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, UserMinus, Ban, MapPin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, EmptyState } from '../../components/ui';

export default function ProfileFriends({
  friends = [],
  loading = false,
  onToggleFollow,
  onToggleBlock,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Card>
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Users className="text-indigo-600" size={20} />
            <span>{t('profile.friends', 'Friends & Following')}</span>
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {friends.map((friend) => {
            const friendName =
              friend.firstName && friend.lastName
                ? `${friend.firstName} ${friend.lastName}`
                : friend.username || 'Student';
            const isFollowing = friend.isFollowing !== false;
            const isBlocked = friend.isBlocked === true;

            return (
              <div
                key={friend.id}
                className="flex items-center justify-between p-3.5 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 transition-all"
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
                  className="flex items-center gap-3 cursor-pointer group flex-1 min-w-0 mr-2 select-none"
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
                      {friend.campus && (
                        <span className="flex items-center gap-0.5 text-indigo-600 font-semibold shrink-0">
                          <MapPin size={10} />
                          {friend.campus}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Buttons: Follow/Unfollow & Block/Unblock */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Unfollow / Follow Toggle */}
                  <Button
                    type="button"
                    variant={isFollowing ? 'outline' : 'primary'}
                    size="sm"
                    icon={isFollowing ? <UserMinus size={13} /> : <UserPlus size={13} />}
                    onClick={() => onToggleFollow && onToggleFollow(friend.id)}
                    className="text-xs font-bold cursor-pointer"
                  >
                    {isFollowing ? t('profile.unfollow', 'Unfollow') : t('profile.follow', 'Follow')}
                  </Button>

                  {/* Block / Unblock Toggle */}
                  <Button
                    type="button"
                    variant={isBlocked ? 'secondary' : 'danger'}
                    size="sm"
                    icon={<Ban size={13} />}
                    onClick={() => onToggleBlock && onToggleBlock(friend.id)}
                    className="text-xs font-bold cursor-pointer"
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
            message={t('profile.noFriends', 'You are not following any users yet.')}
            card={false}
          />
        )
      )}
    </Card>
  );
}
