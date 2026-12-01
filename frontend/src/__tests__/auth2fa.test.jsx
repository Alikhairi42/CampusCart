import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import i18n from '../i18n';
import { AuthProvider, useAuth } from '../context';
import SignIn from '../pages/SignIn';
import Profile from '../pages/Profile';
import SettingsModal from '../pages/Profile/SettingsModal';

const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

function AuthProbe() {
  const { user, pending2fa, loading } = useAuth();
  if (loading) return <div data-testid="loading" />;
  return (
    <div>
      <span data-testid="user">{user ? user.email : 'null'}</span>
      <span data-testid="pending">{String(pending2fa)}</span>
    </div>
  );
}

const submitSignIn = () => {
  const btn = screen
    .getAllByRole('button', { name: 'Sign In' })
    .find((b) => b.getAttribute('type') === 'submit');
  fireEvent.click(btn);
};

describe('2FA login challenge and setup UI', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('keeps user logged out on requires2fa, rejects invalid codes, and logs in on valid code', async () => {
    let authed = false;
    const fullUser = {
      id: 'u1',
      email: 'ali@1337.ma',
      username: 'ali',
      firstName: 'Ali',
      lastName: 'Dev',
      products: [],
    };

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts = {}) => {
        if (url.endsWith('/auth/me')) {
          return authed ? jsonRes({ success: true, data: { user: fullUser } }) : jsonRes({ success: false }, 401);
        }
        if (url.endsWith('/auth/login')) {
          return jsonRes({ success: true, data: { user: { requires2fa: true, id: 'u1', email: 'ali@1337.ma' } } });
        }
        if (url.endsWith('/auth/2fa/verify-login')) {
          if (JSON.parse(opts.body).code === '654321') {
            authed = true;
            return jsonRes({ success: true, data: { user: fullUser } });
          }
          return jsonRes({ success: false, error: { message: 'Invalid verification code' } }, 401);
        }
        if (url.endsWith('/friends')) return jsonRes({ success: true, data: [] });
        return jsonRes({ success: false }, 404);
      })
    );

    render(
      <AuthProvider>
        <MemoryRouter initialEntries={['/signin']}>
          <AuthProbe />
          <Routes>
            <Route path="/signin" element={<SignIn />} />
            <Route path="/profile" element={<Profile />} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    await waitFor(() => expect(screen.queryByTestId('loading')).toBeNull());

    fireEvent.change(screen.getByPlaceholderText('name@example.com'), { target: { value: 'ali@1337.ma' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'Password123!' } });
    submitSignIn();

    await waitFor(() => expect(screen.getByLabelText(/Verification Code/i)).toBeTruthy());
    expect(screen.getByTestId('user').textContent).toBe('null');
    expect(screen.getByTestId('pending').textContent).toBe('true');

    // Invalid code keeps user logged out
    fireEvent.change(screen.getByLabelText(/Verification Code/i), { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify Code' }));
    await waitFor(() => expect(screen.getByText('Invalid verification code')).toBeTruthy());
    expect(screen.getByTestId('user').textContent).toBe('null');

    // Valid code logs in and opens /profile
    fireEvent.change(screen.getByLabelText(/Verification Code/i), { target: { value: '654321' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify Code' }));
    await waitFor(() => {
      expect(screen.getByTestId('user').textContent).toBe('ali@1337.ma');
      expect(screen.getByText('Ali Dev')).toBeTruthy();
    });
  });

  it('generates 2FA QR setup, rejects invalid codes, enables and disables 2FA', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts = {}) => {
        if (url.endsWith('/auth/me')) {
          return jsonRes({ success: true, data: { user: { id: 'u1', email: 'ali@1337.ma', twoFactorEnabled: false } } });
        }
        if (url.endsWith('/auth/2fa/generate')) {
          return jsonRes({ success: true, data: { qrcode: 'data:image/png;base64,QR', secret: 'SECRET32' } });
        }
        if (url.endsWith('/auth/2fa/enable')) {
          return JSON.parse(opts.body).code === '123456'
            ? jsonRes({ success: true, message: '2FA enabled successfully' })
            : jsonRes({ success: false, error: { message: 'Invalid verification code' } }, 401);
        }
        if (url.endsWith('/auth/2fa/disable')) {
          const { password, code } = JSON.parse(opts.body);
          return password === 'Password123!' && code === '654321'
            ? jsonRes({ success: true, message: '2FA has been disabled successfully' })
            : jsonRes({ success: false, error: { message: 'Invalid verification code' } }, 400);
        }
        return jsonRes({ success: false }, 404);
      })
    );

    render(
      <AuthProvider>
        <SettingsModal isOpen={true} onClose={() => {}} />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Enable 2FA' })).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: 'Enable 2FA' }));

    await waitFor(() => expect(screen.getByAltText('Two-factor authentication QR code')).toBeTruthy());
    expect(screen.getByAltText('Two-factor authentication QR code').getAttribute('src')).toBe('data:image/png;base64,QR');
    expect(screen.getByText('SECRET32')).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/6-Digit Code/i), { target: { value: '000000' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify & Enable' }));
    await waitFor(() => expect(screen.getByText('Invalid verification code')).toBeTruthy());

    fireEvent.change(screen.getByLabelText(/6-Digit Code/i), { target: { value: '123456' } });
    fireEvent.click(screen.getByRole('button', { name: 'Verify & Enable' }));
    await waitFor(() => expect(screen.getByText('Two-factor authentication has been enabled.')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: 'Disable 2FA' }));
    fireEvent.change(screen.getByLabelText(/Current Password/i), { target: { value: 'Password123!' } });
    fireEvent.change(screen.getByLabelText(/6-Digit Code/i), { target: { value: '654321' } });
    fireEvent.click(screen.getByRole('button', { name: 'Disable 2FA' }));
    await waitFor(() => expect(screen.getByText('Two-factor authentication has been disabled.')).toBeTruthy());
  });
});
