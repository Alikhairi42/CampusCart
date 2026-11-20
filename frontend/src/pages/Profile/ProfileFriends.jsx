import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, UserPlus, UserCheck, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Avatar, Button, Card, EmptyState } from '../../components/ui';
import {
  apiGetFriendRequests,
  apiAcceptFriendRequest,
  apiRejectFriendRequest,
} from '../../api';

export default function ProfileFriends({
  friends = [],
  loading = false,
  onToggleFriend,
  onFriendAccepted,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('friends'); // 'friends' | 'requests'
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  // Load incoming friend requests
  useEffect(() => {
    let isMounted = true;
    setLoadingRequests(true);

    apiGetFriendRequests()
      .then((res) => {
        if (!isMounted) return;
        const list = res.data?.data?.requests || res.data?.data || [];
        setRequests(Array.isArray(list) ? list : []);
      })
      .catch(() => {
        if (!isMounted) return;
        // Graceful fallback to localStorage cache or default demo requests for immediate testing
        try {
          const cached = localStorage.getItem('campuscart_friend_requests');
          if (cached !== null) {
            setRequests(JSON.parse(cached));
          } else {
            const initialDemo = [
              {
                id: 'demo-user-1',
                firstName: 'Yassine',
                lastName: 'Bennani',
                username: 'ybennani',
                avatarUrl: '',
                isOnline: true,
              },
            ];
            setRequests(initialDemo);
            localStorage.setItem('campuscart_friend_requests', JSON.stringify(initialDemo));
          }
        } catch {
          setRequests([]);
        }
      })
      .finally(() => {
        if (isMounted) setLoadingRequests(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const saveRequests = (newRequests) => {
    setRequests(newRequests);
    try {
      localStorage.setItem('campuscart_friend_requests', JSON.stringify(newRequests));
    } catch {
      // ignore
    }
  };

  const handleAccept = async (requestUser) => {
    setProcessingId(requestUser.id);
    const updatedRequests = requests.filter((r) => r.id !== requestUser.id);
    saveRequests(updatedRequests);

    if (onFriendAccepted) {
      onFriendAccepted(requestUser);
    }

    try {
      await apiAcceptFriendRequest(requestUser.id);
    } catch (err) {
      console.warn('apiAcceptFriendRequest:', err);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDecline = async (requestUser) => {
    setProcessingId(requestUser.id);
    const updatedRequests = requests.filter((r) => r.id !== requestUser.id);
    saveRequests(updatedRequests);

    try {
      await apiRejectFriendRequest(requestUser.id);
    } catch (err) {
      console.warn('apiRejectFriendRequest:', err);
    } finally {
      setProcessingId(null);
    }
  };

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
          <span>{t('profile.friends', 'Friends')}</span>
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
          <span>{t('profile.friendRequests', 'Requests')}</span>
          {requests.length > 0 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-600 text-white font-bold">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      {/* Friends Tab */}
      {activeTab === 'friends' && (
        <>
          {loading && (
            <div className="py-8 text-center text-xs text-slate-400">
              {t('common.loading', 'Loading...')}
            </div>
          )}

          {!loading && friends.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
              {friends.map((friend) => {
                const friendName =
                  friend.firstName && friend.lastName
                    ? `${friend.firstName} ${friend.lastName}`
                    : friend.username || 'Student';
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
                        {isFriend ? t('profile.friend', 'Friend') : t('profile.addFriend', 'Add Friend')}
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
        </>
      )}

      {/* Friend Requests Tab */}
      {activeTab === 'requests' && (
        <>
          {loadingRequests && (
            <div className="py-8 text-center text-xs text-slate-400">
              {t('common.loading', 'Loading...')}
            </div>
          )}

          {!loadingRequests && requests.length > 0 ? (
            <div className="flex flex-col gap-2.5 max-h-[580px] overflow-y-auto pr-1 rtl:pr-0 rtl:pl-1 scrollbar-thin">
              {requests.map((reqUser) => {
                const reqName =
                  reqUser.firstName && reqUser.lastName
                    ? `${reqUser.firstName} ${reqUser.lastName}`
                    : reqUser.username || 'Student';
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
                        {t('profile.accept', 'Accept')}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        icon={<X size={13} />}
                        disabled={isProcessing}
                        onClick={() => handleDecline(reqUser)}
                        className="text-xs font-bold cursor-pointer px-2 py-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50"
                        title={t('profile.decline', 'Decline')}
                      >
                        {t('profile.decline', 'Decline')}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            !loadingRequests && (
              <EmptyState
                message={t('profile.noFriendRequests', 'No friend requests at the moment.')}
                card={false}
              />
            )
          )}
        </>
      )}
    </Card>
  );
}
