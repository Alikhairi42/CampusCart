import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../i18n';
import ProductCard from '../components/product/ProductCard';
import ProductSearch from '../components/product/ProductSearch';
import Header from '../components/layout/Header';
import PrivacyPolicy from '../pages/PrivacyPolicy';
import { AxiosError } from 'axios';
import { AuthProvider } from '../context';
import { api } from '../api';

const origAdapter = api.defaults.adapter;

describe('ProductCard keyboard accessibility and i18n/RTL behavior', () => {
  afterEach(() => {
    api.defaults.adapter = origAdapter;
    cleanup();
    vi.restoreAllMocks();
  });

  it('keeps ProductCard open and delete as separate keyboard-accessible buttons', async () => {
    await i18n.changeLanguage('en');
    const onSelect = vi.fn();
    const onDelete = vi.fn();
    const product = { id: 'p1', title: 'Laptop', description: 'Clean', price: 100, images: [] };

    render(<ProductCard product={product} onSelect={onSelect} onDelete={onDelete} />);

    const openBtn = screen.getByRole('button', { name: /Laptop/i });
    const deleteBtn = screen.getByRole('button', { name: 'Delete' });

    expect(openBtn.contains(deleteBtn)).toBe(false);
    expect(deleteBtn.contains(openBtn)).toBe(false);

    fireEvent.click(openBtn);
    expect(onSelect).toHaveBeenCalledWith(product);
    expect(onDelete).not.toHaveBeenCalled();

    fireEvent.click(deleteBtn);
    expect(onDelete).toHaveBeenCalledWith('p1');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('applies RTL direction and Arabic translations across Header and PrivacyPolicy', async () => {
    api.defaults.adapter = vi.fn(async (config) =>
      Promise.reject(new AxiosError('Unauthorized', 'ERR_BAD_REQUEST', config, {}, { status: 401, data: {}, config, headers: {} }))
    );
    await i18n.changeLanguage('ar');

    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('ar');

    render(<ProductSearch />);
    expect(screen.getByRole('textbox').className).toContain('rtl:pr-10');
    cleanup();

    const { container } = render(
      <AuthProvider>
        <MemoryRouter>
          <Header />
          <PrivacyPolicy />
        </MemoryRouter>
      </AuthProvider>
    );
    expect(container.querySelector('[dir="ltr"]')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'سياسة الخصوصية' })).toBeTruthy();
    await waitFor(() => expect(screen.getByText('تسجيل الدخول')).toBeTruthy());
    cleanup();

    await i18n.changeLanguage('en');
    expect(document.documentElement.dir).toBe('ltr');
  });
});
