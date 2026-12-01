import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, EmptyState, FormError } from '../../components/ui';
import {
  apiGetFriendRequests,
  apiAcceptFriendRequest,
  apiRejectFriendRequest,
} from '../../api';

export default function ProfileFriends({
  friends = [],
  loading = false,
  error = '',
  onToggleFriend,
  onFriendAccepted,
  onFriendRollback,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('friends');
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoadingRequests(true);
    setRequestError('');

    apiGetFriendRequests()
      .then((res) => {
        if (!isMounted) return;
        if (!res.ok) {
          setRequestError(res.data?.error?.message || res.data?.message || t('errors.generic'));
          setRequests([]);
          return;
        }
        // Backend returns: { data: [ { id: friendshipId, requester: { id, firstName, ... } } ] }
        // We flatten: spread requester fields + keep friendshipId for accept/decline API calls
        const raw = res.data?.data || [];
        const mapped = Array.isArray(raw)
          ? raw.map((r) => ({
              ...r.requester,       // user fields: id, firstName, lastName, username, avatarUrl
              friendshipId: r.id,   // friendship UUID needed for PUT /api/friends/requests/:id
            })).filter((r) => r.id)
          : [];
        setRequests(mapped);
      })
      .catch(() => {
        if (!isMounted) return;
        setRequests([]);
        setRequestError(t('errors.networkError'));
      })
      .finally(() => {
        if (isMounted) setLoadingRequests(false);
      });

    return () => {
      isMounted = false;
    };
  }, [t]);

  const respondToRequest = async (requestUser, action) => {
    const prevRequests = requests;
    setProcessingId(requestUser.id);
    setRequestError('');
    setRequests(requests.filter((r) => r.id !== requestUser.id));
    if (action === 'accept') onFriendAccepted?.(requestUser);

    const rollback = (errMsg) => {
      setRequests(prevRequests);
      if (action === 'accept') onFriendRollback?.(requestUser.id);
      setRequestError(errMsg);
    };

    try {
      const targetId = requestUser.friendshipId || requestUser.id;
      const res = await (action === 'accept'
        ? apiAcceptFriendRequest(targetId)
        : apiRejectFriendRequest(targetId));
      if (!res?.ok) {
        rollback(res?.data?.error?.message || res?.data?.message || t('errors.generic'));
      }
    } catch {
      rollback(t('errors.networkError'));
    } finally {
      setProcessingId(null);
    }
  };

  const handleAccept = (requestUser) => respondToRequest(requestUser, 'accept');
  const handleDecline = (requestUser) => respondToRequest(requestUser, 'decline');

  return (
    <Card className="h-full">
      {/* 2 Tabs: Friends vs Friend Requests */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-100/90 rounded-2xl mb-4 border border-slate-200/70">
        <button
          type="button"
          onClick={() => setActiveTab('friends')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'friends'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users size={15} />
          <span>{t('profile.friends')}</span>
          <span
            className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
              activeTab === 'friends'
                ? 'bg-indigo-50 text-indigo-600'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            {friends.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'requests'
              ? 'bg-white text-indigo-600 shadow-xs'
              : 'text-slate-500 hover:text-slate-800'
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

      {/* Friends Tab */}
      <FormError message={error || requestError} align="center" className="mb-3" />

      {activeTab === 'friends' && (
        <>
          {loading && (
            <div className="py-8 text-center text-xs text-slate-400">
              {t('common.loading')}
            </div>
          )}

          {!loading && friends.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
              {friends.map((friend) => {
                const friendName =
                  friend.firstName && friend.lastName
                    ? `${friend.firstName} ${friend.lastName}`
                    : friend.username || t('profile.defaultName');
                const isFriend = friend.isFriend !== false;

                return (
                  <div
                    key={friend.id}
                    className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between p-3 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 gap-2.5 transition-all"
                  >
                    {/* Friend Info */}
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

                    {/* Friend Action */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto lg:self-end xl:self-auto">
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
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !loading && (
              <EmptyState
                message={t('profile.noFriends')}
                card={false}
              />
            )
          )}
        </>
      )}

      {/* Friend Requests Tab */}
      {activeTab === 'requests' && (
        <>
          {loadingRequests && (
            <div className="py-8 text-center text-xs text-slate-400">
              {t('common.loading')}
            </div>
          )}

          {!loadingRequests && requests.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
              {requests.map((reqUser) => {
                const reqName =
                  reqUser.firstName && reqUser.lastName
                    ? `${reqUser.firstName} ${reqUser.lastName}`
                    : reqUser.username || t('profile.defaultName');
                const isProcessing = processingId === reqUser.id;

                return (
                  <div
                    key={reqUser.id}
                    className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-start xl:items-center justify-between p-3 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 gap-2.5 transition-all"
                  >
                    {/* User Info */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => navigate(`/profile/${reqUser.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          navigate(`/profile/${reqUser.id}`);
                        }
                      }}
                      className="flex items-center gap-2.5 cursor-pointer group min-w-0 flex-1 select-none"
                    >
                      <Avatar
                        size="md"
                        src={reqUser.avatarUrl}
                        alt={reqName}
                        isOnline={reqUser.isOnline}
                        className="rounded-full shadow-xs shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
                          {reqName}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          {reqUser.username && <span className="truncate">@{reqUser.username}</span>}
                        </div>
                      </div>
                    </div>

                    {/* Accept & Decline Buttons */}
                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto lg:self-end xl:self-auto">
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
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !loadingRequests && (
              <EmptyState
                message={t('profile.noFriendRequests')}
                card={false}
              />
            )
          )}
        </>
      )}
    </Card>
  );
}
