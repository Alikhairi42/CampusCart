import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api } from '../../../api';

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

    api.get(`/friends/checkisfriend/${targetUserId}`)
      .then((res) => {
        if (!isMounted) return;
        const ship = res?.data;
        if (ship?.status === 'ACCEPTED') {
          setFriendStatus('friend');
          setFriendshipId(ship.id || null);
        } else if (ship?.status === 'PENDING') {
          const isIncoming = String(ship.addresseeId) === String(currentUser.id);
          setFriendStatus(isIncoming ? 'incoming' : 'pending');
          setFriendshipId(ship.id || null);
        } else {
          setFriendStatus('none');
          setFriendshipId(null);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setFriendStatus('none');
        setFriendshipId(null);
        setFriendError(err.message);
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
      onSuccess?.(res);
    } catch (err) {
      setFriendStatus(prevStatus);
      setFriendshipId(prevFriendshipId);
      setFriendError(err.message);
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
        ? api.post('/friends/requests', { userId: targetUserId })
        : api.delete(`/friends/${friendshipId || targetUserId}`);

    return runFriendAction(nextStatus, apiCall, (res) => {
      setFriendshipId(friendStatus === 'none' ? res?.data?.id || null : null);
    });
  };

  const handleRespondRequest = (action) => {
    if (!friendshipId) return;
    const targetId = friendshipId;
    return runFriendAction(
      action === 'accept' ? 'friend' : 'none',
      () => api.put(`/friends/requests/${targetId}`, { action }),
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
