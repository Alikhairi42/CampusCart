import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../api';


/**
 * Fetches incoming friend requests and handles optimistic accept/decline actions.
 */
export default function useFriendRequests({ onFriendAccepted, onFriendRollback }) {
  const { t } = useTranslation();
  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoadingRequests(true);
    setRequestError('');

    api.get('/friends/requests')
      .then((res) => {
        if (!isMounted) return;
        // Backend returns: { data: [ { id: friendshipId, requester: { id, firstName, ... } } ] }
        const raw = res?.data || [];
        const mapped = Array.isArray(raw)
          ? raw
              .map((r) => ({
                ...r.requester,
                friendshipId: r.id,
              }))
              .filter((r) => r.id)
          : [];
        setRequests(mapped);
      })
      .catch((err) => {
        if (!isMounted) return;
        setRequests([]);
        setRequestError(err.message);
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
      await api.put(`/friends/requests/${targetId}`, { action });
    } catch (err) {
      rollback(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  return {
    requests,
    loadingRequests,
    requestError,
    processingId,
    handleAccept: (requestUser) => respondToRequest(requestUser, 'accept'),
    handleDecline: (requestUser) => respondToRequest(requestUser, 'decline'),
  };
}
