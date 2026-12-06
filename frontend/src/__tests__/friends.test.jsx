import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import i18n from '../i18n';
import { AxiosError } from 'axios';
import { AuthProvider } from '../context';
import { api } from '../api';
import Profile from '../pages/Profile';
import Friends from '../pages/Friends';
import FriendsPanel from '../pages/Friends/FriendsPanel';

const origAdapter = api.defaults.adapter;
const apiRes = (config, data, status = 200) => {
  const res = { status, statusText: status < 300 ? 'OK' : 'Error', headers: {}, config, data };
  if (status >= 400) {
    return Promise.reject(new AxiosError(data?.error?.message || 'Error', 'ERR_BAD_RESPONSE', config, {}, res));
  }
  return res;
};

describe('Friend UI backend loading, rollback, and errors', () => {
  beforeEach(async () => {
    localStorage.setItem('campuscart_has_session', '1');
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    localStorage.clear();
    api.defaults.adapter = origAdapter;
    cleanup();
    vi.restoreAllMocks();
  });

  it('loads checkisfriend state on public Profile and rolls back with error on action failure', async () => {
    api.defaults.adapter = vi.fn(async (config) => {
      const url = config.url || '';
      const method = (config.method || 'get').toUpperCase();
      if (url.endsWith('/auth/me')) {
        return apiRes(config, { success: true, data: { user: { id: 'u1', email: 'me@1337.ma' } } });
      }
      if (url.endsWith('/users/u2')) {
        return apiRes(config, {
          success: true,
          data: { id: 'u2', firstName: 'Sara', lastName: 'User', phone: '+1 555 0100', products: [] },
        });
      }
      if (url.endsWith('/friends/checkisfriend/u2')) {
        return apiRes(config, {
          success: true,
          data: { id: 'f1', requesterId: 'u1', addresseeId: 'u2', status: 'PENDING' },
        });
      }
      if (url.endsWith('/friends/f1') && method === 'DELETE') {
        return apiRes(config, { success: false, error: { message: 'Could not cancel request' } }, 500);
      }
      return apiRes(config, { success: false }, 404);
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/profile/u2']}>
          <Routes>
            <Route path="/profile/:id" element={<Profile />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByText('+1 555 0100')).toBeTruthy());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel Request' })).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Cancel Request' }));

    await waitFor(() => {
      expect(screen.getByText('Could not cancel request')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Cancel Request' })).toBeTruthy();
    });
  });

  it('accepts a friend request in FriendsPanel and notifies parent', async () => {
    api.defaults.adapter = vi.fn(async (config) => {
      const url = config.url || '';
      const method = (config.method || 'get').toUpperCase();
      if (url.endsWith('/friends/requests') && method === 'GET') {
        return apiRes(config, {
          success: true,
          data: [{ id: 'req-1', requester: { id: 'u3', firstName: 'Omar', lastName: 'K', username: 'omar' } }],
        });
      }
      if (url.endsWith('/friends/requests/req-1') && method === 'PUT') {
        return apiRes(config, { success: true });
      }
      return apiRes(config, { success: false }, 404);
    });

    const onAccepted = vi.fn();

    render(
      <MemoryRouter>
        <FriendsPanel friends={[]} onFriendAccepted={onAccepted} />
      </MemoryRouter>
    );

    await waitFor(() => expect(screen.getByText('Omar K')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    await waitFor(() => {
      expect(screen.queryByText('Omar K')).toBeNull();
    });
    expect(onAccepted).toHaveBeenCalledTimes(1);
  });

  it('loads the friend list from the dedicated Friends page', async () => {
    api.defaults.adapter = vi.fn(async (config) => {
      const url = config.url || '';
      if (url.endsWith('/auth/me')) {
        return apiRes(config, { success: true, data: { user: { id: 'u1' } } });
      }
      if (url.endsWith('/friends')) {
        return apiRes(config, {
          success: true,
          data: [{
            id: 'friendship-1',
            requester: { id: 'u1' },
            addressee: { id: 'u2', firstName: 'Sara', lastName: 'Friend' },
          }],
        });
      }
      if (url.endsWith('/friends/requests')) {
        return apiRes(config, { success: true, data: [] });
      }
      return apiRes(config, { success: false }, 404);
    });

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/friends']}>
          <Routes>
            <Route path="/friends" element={<Friends />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByRole('heading', { level: 1, name: 'Friends' })).toBeTruthy());
    await waitFor(() => expect(screen.getByText('Sara Friend')).toBeTruthy());
  });
});
