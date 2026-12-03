import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  apiCheckIsFriend,
  apiSendFriendRequest,
  apiRemoveFriend,
  apiAcceptFriendRequest,
  apiRejectFriendRequest,
} from '../../api';

/**
 * Manages friendship status lookup and optimistic add/remove/accept/decline mutations.
 */
export default function useFriendshipStatus({ targetUserId, currentUser }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [friendStatus, setFriendStatus] = useState('none'); // 'none' | 'pending' | 'incoming' | 'friend'
  const [friendshipId, setFriendshipId] = useState(null);
  const [friendChecking, setFriendChecking] = useState(false);
  const [friendLoading, setFriendLoading] = useState(false);
  const [friendError, setFriendError] = useState('');

  useEffect(() => {
    if (!currentUser?.id || !targetUserId || String(currentUser.id) === String(targetUserId)) {
      setFriendStatus('none');
      setFriendshipId(null);
      setFriendChecking(false);
      return;
    }

    let isMounted = true;
    setFriendChecking(true);
    setFriendError('');

    apiCheckIsFriend(targetUserId)
      .then((res) => {
        if (!isMounted) return;
        if (res.ok && res.data?.data) {
          const ship = res.data.data;
          if (ship.status === 'ACCEPTED') {
            setFriendStatus('friend');
            setFriendshipId(ship.id || null);
          } else if (ship.status === 'PENDING') {
            const isIncoming = String(ship.addresseeId) === String(currentUser.id);
            setFriendStatus(isIncoming ? 'incoming' : 'pending');
            setFriendshipId(ship.id || null);
          } else {
            setFriendStatus('none');
            setFriendshipId(null);
          }
        } else {
          setFriendStatus('none');
          setFriendshipId(null);
          setFriendError(res.data?.error?.message || res.data?.message || t('errors.generic'));
        }
      })
      .catch(() => {
        if (!isMounted) return;
        setFriendStatus('none');
        setFriendshipId(null);
        setFriendError(t('errors.networkError'));
      })
      .finally(() => {
        if (isMounted) setFriendChecking(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUser?.id, targetUserId, t]);

  const runFriendAction = async (nextStatus, apiCall, onSuccess) => {
    const prevStatus = friendStatus;
    const prevFriendshipId = friendshipId;

    setFriendError('');
    setFriendLoading(true);
    setFriendStatus(nextStatus);

    try {
      const res = await apiCall();
      if (res?.ok) {
        onSuccess?.(res);
      } else {
        setFriendStatus(prevStatus);
        setFriendshipId(prevFriendshipId);
        setFriendError(res?.data?.error?.message || res?.data?.message || t('errors.generic'));
      }
    } catch {
      setFriendStatus(prevStatus);
      setFriendshipId(prevFriendshipId);
      setFriendError(t('errors.networkError'));
    } finally {
      setFriendLoading(false);
    }
  };

  const handleToggleFriend = () => {
    if (!currentUser) {
      navigate('/signin');
      return;
    }
    const nextStatus = friendStatus === 'none' ? 'pending' : 'none';
    const apiCall = () =>
      friendStatus === 'none'
        ? apiSendFriendRequest(targetUserId)
        : apiRemoveFriend(friendshipId || targetUserId);

    return runFriendAction(nextStatus, apiCall, (res) => {
      setFriendshipId(friendStatus === 'none' ? res.data?.data?.id || null : null);
    });
  };

  const handleRespondRequest = (action) => {
    if (!friendshipId) return;
    const targetId = friendshipId;
    return runFriendAction(
      action === 'accept' ? 'friend' : 'none',
      () => (action === 'accept' ? apiAcceptFriendRequest(targetId) : apiRejectFriendRequest(targetId)),
      () => {
        if (action === 'decline') setFriendshipId(null);
      }
    );
  };

  return {
    friendStatus,
    friendChecking,
    friendLoading,
    friendError,
    handleToggleFriend,
    handleRespondRequest,
  };
}
