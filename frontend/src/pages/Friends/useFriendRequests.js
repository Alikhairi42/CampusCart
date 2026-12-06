import { useState, useEffect } from 'react';
import { api } from '../../api';

export default function useFriendRequests(onFriendAccepted) {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    api.get('/friends/requests')
      .then((res) => {
        const mapped = (res?.data || [])
          .map((r) => ({ ...r.requester, friendshipId: r.id }))
          .filter((r) => r.id);
        setRequests(mapped);
      })
      .catch(() => {});
  }, []);

  const respondToRequest = async (requestUser, action) => {
    try {
      await api.put(`/friends/requests/${requestUser.friendshipId || requestUser.id}`, { action });
      setRequests((prev) => prev.filter((r) => r.id !== requestUser.id));
      if (action === 'accept') onFriendAccepted?.(requestUser);
    } catch {
      // ignore error
    }
  };

  return {
    requests,
    handleAccept: (user) => respondToRequest(user, 'accept'),
    handleDecline: (user) => respondToRequest(user, 'decline'),
  };
}
