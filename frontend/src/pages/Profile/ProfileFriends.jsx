import React, { useState } from 'react';
import { Users, UserPlus, UserCheck, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Card, EmptyState, FormError } from '../../components/ui';
import useFriendRequests from './useFriendRequests';
import FriendListItem from './FriendListItem';

/**
 * Tabbed friends and incoming friend-requests panel on the owner's profile page.
 */
export default function ProfileFriends({
  friends = [],
  loading = false,
  error = '',
  onToggleFriend,
  onFriendAccepted,
  onFriendRollback,
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('friends');
  const {
    requests,
    loadingRequests,
    requestError,
    processingId,
    handleAccept,
    handleDecline,
  } = useFriendRequests({ onFriendAccepted, onFriendRollback });

  return (
    <Card className="h-full">
      <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl mb-4 border border-slate-200/70">
        <button
          type="button"
          onClick={() => setActiveTab('friends')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'friends' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={15} />
          <span>{t('profile.friends')}</span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === 'friends' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-600'
            }`}
          >
            {friends.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'requests' ? 'bg-white text-indigo-600 shadow-xs' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <UserPlus size={15} />
          <span>{t('profile.friendRequests')}</span>
          {requests.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      <FormError message={error || requestError} align="center" className="mb-3" />

      {activeTab === 'friends' && (
        <>
          {loading && (
            <div className="py-8 text-center text-xs text-slate-400">{t('common.loading')}</div>
          )}

          {!loading && friends.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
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
                        icon={isFriend ? <UserCheck size={13} /> : <UserPlus size={13} />}
                        onClick={() => onToggleFriend?.(friend.id)}
                        className="text-xs font-bold cursor-pointer px-2.5 py-1"
                      >
                        {isFriend ? t('profile.friend') : t('profile.addFriend')}
                      </Button>
                    }
                  />
                );
              })}
            </div>
          ) : (
            !loading && <EmptyState message={t('profile.noFriends')} card={false} />
          )}
        </>
      )}

      {activeTab === 'requests' && (
        <>
          {loadingRequests && (
            <div className="py-8 text-center text-xs text-slate-400">{t('common.loading')}</div>
          )}

          {!loadingRequests && requests.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
              {requests.map((reqUser) => {
                const isProcessing = processingId === reqUser.id;
                return (
                  <FriendListItem
                    key={reqUser.id}
                    user={reqUser}
                    actions={
                      <>
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          icon={<Check size={13} />}
                          disabled={isProcessing}
                          onClick={() => handleAccept(reqUser)}
                          className="text-xs font-bold cursor-pointer px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                          {t('profile.accept')}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          icon={<X size={13} />}
                          disabled={isProcessing}
                          onClick={() => handleDecline(reqUser)}
                          className="text-xs font-bold cursor-pointer px-2 py-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                          title={t('profile.decline')}
                        >
                          {t('profile.decline')}
                        </Button>
                      </>
                    }
                  />
                );
              })}
            </div>
          ) : (
            !loadingRequests && <EmptyState message={t('profile.noFriendRequests')} card={false} />
          )}
        </>
      )}
    </Card>
  );
}
