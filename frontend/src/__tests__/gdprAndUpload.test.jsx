import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import i18n from '../i18n';
import { AxiosError } from 'axios';
import { AuthProvider } from '../context';
import { api } from '../api';
import SettingsModal from '../pages/Profile/ProfileCard/SettingsModal';
import EditProfileModal from '../pages/Profile/ProfileCard/EditProfileModal';
import AddProductModal from '../pages/Profile/ListingCard/AddProductModal';

const origAdapter = api.defaults.adapter;
const apiRes = (config, data, status = 200) => {
  const res = { status, statusText: status < 300 ? 'OK' : 'Error', headers: {}, config, data };
  if (status >= 400) {
    return Promise.reject(new AxiosError(data?.error?.message || 'Error', 'ERR_BAD_RESPONSE', config, {}, res));
  }
  return res;
};

const jsonRes = (body, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});

const makeFile = (name, type, size = 1024) => {
  const file = new File(['x'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('GDPR flows and upload validation', () => {
  const origCreate = URL.createObjectURL;
  const origRevoke = URL.revokeObjectURL;

  beforeEach(async () => {
    localStorage.setItem('campuscart_has_session', '1');
    await i18n.changeLanguage('en');
  });

  afterEach(() => {
    localStorage.clear();
    api.defaults.adapter = origAdapter;
    cleanup();
    vi.restoreAllMocks();
    URL.createObjectURL = origCreate;
    URL.revokeObjectURL = origRevoke;
  });

  it('exports GDPR JSON, revokes Blob URL, uses password modal (no window.prompt), and verifies confirm-delete flow', async () => {
    const promptSpy = vi.spyOn(window, 'prompt').mockImplementation(() => {
      throw new Error('window.prompt must not be called');
    });
    const token = 'a'.repeat(64);
    let deleted = false;

    api.defaults.adapter = vi.fn(async (config) => {
      const url = config.url || '';
      if (url.endsWith('/auth/me')) {
        return deleted
          ? apiRes(config, { success: false }, 401)
          : apiRes(config, { success: true, data: { user: { id: 'u1', email: 'a@b.com' } } });
      }
      if (url.endsWith('/gdpr/export')) return apiRes(config, { id: 'u1', email: 'a@b.com' });
      if (url.endsWith('/gdpr')) {
        return JSON.parse(config.data).password === 'Password123!'
          ? apiRes(config, { success: true, pendingConfirmation: true })
          : apiRes(config, { success: false, error: { message: 'Incorrect password' } }, 401);
      }
      return apiRes(config, { success: false }, 404);
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async (url, opts = {}) => {
        if (url.endsWith('/auth/me')) {
          return deleted
            ? jsonRes({ success: false }, 401)
            : jsonRes({ success: true, data: { user: { id: 'u1', email: 'a@b.com' } } });
        }
        if (url === `/api/gdpr/confirm-delete?token=${token}`) {
          return {
            ok: true,
            status: 200,
            text: async () =>
              `<form method="POST" action="/api/gdpr/confirm-delete"><input type="hidden" name="token" value="${token}"><button type="submit">Confirm deletion</button></form>`,
          };
        }
        if (url === '/api/gdpr/confirm-delete' && opts.method === 'POST') {
          deleted = true;
          return { ok: true, status: 200, text: async () => '<h2>Account successfully deleted!</h2>' };
        }
        return jsonRes({ success: false }, 404);
      })
    );

    const objectUrl = 'blob:http://localhost/gdpr-1';
    URL.createObjectURL = vi.fn(() => objectUrl);
    URL.revokeObjectURL = vi.fn();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <AuthProvider>
        <SettingsModal isOpen={true} onClose={() => {}} />
      </AuthProvider>
    );

    await waitFor(() => expect(screen.getByRole('button', { name: 'Download My Data (JSON)' })).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: 'Download My Data (JSON)' }));
    await waitFor(() => expect(screen.getByText('Data downloaded successfully as JSON!')).toBeTruthy());
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith(objectUrl);

    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    expect(promptSpy).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Current Password/i), { target: { value: 'Password123!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Delete Account' }));
    await waitFor(() =>
      expect(
        screen.getByText('A confirmation link has been sent to your email address. Please click on it to confirm your account deletion.')
      ).toBeTruthy()
    );

    const pageHtml = await (await fetch(`/api/gdpr/confirm-delete?token=${token}`)).text();
    const host = document.createElement('div');
    host.innerHTML = pageHtml;
    const form = host.querySelector('form');
    const finalHtml = await (
      await fetch(form.getAttribute('action'), { method: form.getAttribute('method'), body: new FormData(form) })
    ).text();
    expect(finalHtml).toContain('Account successfully deleted!');
    expect((await fetch('/api/auth/me')).status).toBe(401);
  });

  it('enforces JPEG/PNG/WebP, 5MB limit, and max 6 photos across upload modals', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:preview');
    URL.revokeObjectURL = vi.fn();
    api.defaults.adapter = vi.fn(async (config) => {
      const url = config.url || '';
      if (url.endsWith('/auth/me')) {
        return apiRes(config, { success: true, data: { user: { id: 'u1', firstName: 'Ali', lastName: 'Dev', campus: 'RABAT' } } });
      }
      if (url.endsWith('/category')) return apiRes(config, { success: true, data: [{ id: 1, name: 'Electronics' }] });
      return apiRes(config, { success: false }, 404);
    });

    render(
      <AuthProvider>
        <EditProfileModal isOpen={true} onClose={() => {}} />
      </AuthProvider>
    );
    await waitFor(() => expect(screen.getByDisplayValue('Ali')).toBeTruthy());
    const avatarInput = document.querySelector('input[type="file"]');
    expect(avatarInput.getAttribute('accept')).toBe('image/jpeg,image/png,image/webp');
    fireEvent.change(avatarInput, { target: { files: [makeFile('bad.gif', 'image/gif')] } });
    expect(screen.getByText('Only image files (JPG, PNG, WebP) are allowed.')).toBeTruthy();
    cleanup();

    render(
      <AuthProvider>
        <AddProductModal isOpen={true} onClose={() => {}} onAdd={() => {}} />
      </AuthProvider>
    );
    await waitFor(() => expect(document.querySelector('input[type="file"]')).toBeTruthy());
    const prodInput = document.querySelector('input[type="file"]');
    expect(prodInput.getAttribute('accept')).toBe('image/jpeg,image/png,image/webp');
    fireEvent.change(prodInput, { target: { files: [makeFile('big.png', 'image/png', 6 * 1024 * 1024)] } });
    expect(screen.getByText('Image size must be under 5MB.')).toBeTruthy();
    fireEvent.change(prodInput, {
      target: { files: Array.from({ length: 7 }, (_, i) => makeFile(`p${i}.webp`, 'image/webp')) },
    });
    expect(screen.getByText('Maximum 6 photos allowed')).toBeTruthy();
    expect(screen.getByText('6/6')).toBeTruthy();
  });
});
