import { useEffect } from 'react';
import { request } from '../api/client';
import { useAuth } from '../context';

const HEARTBEAT_INTERVAL_MS = 30_000;

export default function PresenceHeartbeat() {
  const { user } = useAuth();
  const authenticatedUserId = user?.requires2fa ? null : user?.id;

  useEffect(() => {
    if (!authenticatedUserId) return;

    const controller = new AbortController();
    const sendHeartbeat = () => {
      request('/auth/heartbeat', { method: 'POST', signal: controller.signal }).catch(() => {
        // The next heartbeat retries after a network failure.
      });
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') sendHeartbeat();
    };

    sendHeartbeat();
    const timer = window.setInterval(sendHeartbeat, HEARTBEAT_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controller.abort();
    };
  }, [authenticatedUserId]);

  return null;
}
