import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../api';



export default function useFriendshipStatus({ targetUserId, currentUser }) {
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
    let latestCheck = 0;
    const checkFriendship = async () => {
      const checkId = ++latestCheck;
      setFriendChecking(true);
      setFriendError('');

      try {
        const res = await api.get(`/friends/checkisfriend/${targetUserId}`);
        if (!isMounted || checkId !== latestCheck) return;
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
      } catch (err) {
        if (!isMounted || checkId !== latestCheck) return;
        setFriendStatus('none');
        setFriendshipId(null);
        setFriendError(err.message);
      } finally {
        if (isMounted && checkId === latestCheck) setFriendChecking(false);
      }
    };

    const checkWhenVisible = () => {
      if (document.visibilityState === 'visible') checkFriendship();
    };

    checkFriendship();
    window.addEventListener('focus', checkFriendship);
    document.addEventListener('visibilitychange', checkWhenVisible);

    return () => {
      isMounted = false;
      window.removeEventListener('focus', checkFriendship);
      document.removeEventListener('visibilitychange', checkWhenVisible);
    };
  }, [currentUser?.id, targetUserId]);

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
      if (err?.response?.data?.error?.code === 'FRIENDSHIP_NOT_FOUND') {
        setFriendStatus('none');
        setFriendshipId(null);
        setFriendError('');
        return;
      }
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
