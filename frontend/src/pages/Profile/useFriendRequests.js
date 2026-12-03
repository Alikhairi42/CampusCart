import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  apiGetFriendRequests,
  apiAcceptFriendRequest,
  apiRejectFriendRequest,
} from '../../api';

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

    apiGetFriendRequests()
      .then((res) => {
        if (!isMounted) return;
        if (!res.ok) {
          setRequestError(res.data?.error?.message || res.data?.message || t('errors.generic'));
          setRequests([]);
          return;
        }
        // Backend returns: { data: [ { id: friendshipId, requester: { id, firstName, ... } } ] }
        const raw = res.data?.data || [];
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

  return {
    requests,
    loadingRequests,
    requestError,
    processingId,
    handleAccept: (requestUser) => respondToRequest(requestUser, 'accept'),
    handleDecline: (requestUser) => respondToRequest(requestUser, 'decline'),
  };
}
