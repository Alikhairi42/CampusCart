import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import i18n from '../i18n';
import { AuthProvider } from '../context';
import UserProfile from '../pages/UserProfile';
import ProfileFriends from '../pages/Profile/ProfileFriends';

const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

describe('Friend UI backend loading, rollback, and errors', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('loads checkisfriend state on UserProfile and rolls back with error on action failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts = {}) => {
        if (url.endsWith('/auth/me')) {
          return jsonRes({ success: true, data: { user: { id: 'u1', email: 'me@1337.ma' } } });
        }
        if (url.endsWith('/users/u2')) {
          return jsonRes({ success: true, data: { id: 'u2', firstName: 'Sara', lastName: 'User', products: [] } });
        }
        if (url.endsWith('/friends/checkisfriend/u2')) {
          return jsonRes({
            success: true,
            data: { id: 'f1', requesterId: 'u1', addresseeId: 'u2', status: 'PENDING' },
          });
        }
        if (url.endsWith('/friends/f1') && opts.method === 'DELETE') {
          return jsonRes({ success: false, error: { message: 'Could not cancel request' } }, 500);
        }
        return jsonRes({ success: false }, 404);
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/profile/u2']}>
          <Routes>
            <Route path="/profile/:id" element={<UserProfile />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel Request' })).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Cancel Request' }));

    await waitFor(() => {
      expect(screen.getByText('Could not cancel request')).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Cancel Request' })).toBeTruthy();
    });
  });

  it('rolls back friend request accept on failure and shows backend error in ProfileFriends', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts = {}) => {
        if (url.endsWith('/friends/requests') && (!opts.method || opts.method === 'GET')) {
          return jsonRes({
            success: true,
            data: [{ id: 'req-1', requester: { id: 'u3', firstName: 'Omar', lastName: 'K', username: 'omar' } }],
          });
        }
        if (url.endsWith('/friends/requests/req-1') && opts.method === 'PUT') {
          return jsonRes({ success: false, error: { message: 'Failed to accept request' } }, 500);
        }
        return jsonRes({ success: false }, 404);
      })
    );

    const onAccepted = vi.fn();
    const onRollback = vi.fn();

    render(
      <MemoryRouter>
        <ProfileFriends friends={[]} onFriendAccepted={onAccepted} onFriendRollback={onRollback} />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /Friend Requests/i }));
    await waitFor(() => expect(screen.getByText('Omar K')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    await waitFor(() => {
      expect(screen.getByText('Failed to accept request')).toBeTruthy();
      expect(screen.getByText('Omar K')).toBeTruthy();
    });
    expect(onAccepted).toHaveBeenCalledTimes(1);
    expect(onRollback).toHaveBeenCalledWith('u3');
  });
});
