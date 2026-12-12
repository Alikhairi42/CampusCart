import { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n';
import { api, getErrorMessage } from '../api';

const AuthContext = createContext();
const SESSION_FLAG_KEY = 'campuscart_has_session';

function hasSessionHint() {
  try {
    return typeof window !== 'undefined' && window.localStorage?.getItem(SESSION_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionHint(active) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    if (active) window.localStorage.setItem(SESSION_FLAG_KEY, '1');
    else window.localStorage.removeItem(SESSION_FLAG_KEY);
  } catch {
    // ignore storage access errors
  }
}

export function parseApiError(err, fallback = i18n.t('errors.generic')) {
  return {
    success: false,
    message: getErrorMessage(err, fallback),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasSessionHint()) {
      setLoading(false);
      return;
    }

    api.get('/auth/me')
      .then((res) => {
        if (res?.data?.user) {
          setUser(res.data.user);
        } else {
          setSessionHint(false);
        }
      })
      .catch((err) => {
        if (err?.response?.status === 401) {
          setUser(null);
          setSessionHint(false);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const loadAuthenticatedUser = async (fallbackUser) => {
    const me = await api.get('/auth/me').catch(() => null);
    const nextUser = me?.data?.user || fallbackUser;
    setUser(nextUser);
    return nextUser;
  };

  const handleAuth = async (url, payload, fallbackMessage) => {
    try {
      const res = await api.post(url, payload);
      const authUser = res?.data?.user;
      if (!authUser) return { success: false, message: fallbackMessage };
      setSessionHint(true);
      const finalUser = await loadAuthenticatedUser(authUser);
      return { success: true, data: finalUser };
    } catch (err) {
      return parseApiError(err, fallbackMessage);
    }
  };

  const login = (credentials) =>
    handleAuth('/auth/login', credentials, i18n.t('errors.invalidCredentials'));
  const register = (regData) =>
    handleAuth('/auth/register', regData, i18n.t('errors.registrationFailed'));

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setSessionHint(false);
    setUser(null);
  };

  const updateProfile = async (updates) => {
    try {
      const res = await api.put('/users/me', updates);
      if (!res?.data) return { success: false, message: i18n.t('errors.updateProfileFailed') };
      setUser((prev) => ({ ...prev, ...res.data }));
      return { success: true, data: res.data };
    } catch (err) {
      return parseApiError(err, i18n.t('errors.updateProfileFailed'));
    }
  };

  const updateUserProducts = (updater) => {
    setUser((prev) => {
      if (!prev) return prev;
      const currentProducts = Array.isArray(prev.products) ? prev.products : [];
      const nextProducts = typeof updater === 'function' ? updater(currentProducts) : updater;
      return { ...prev, products: nextProducts };
    });
  };

  const deleteAccount = async (password) => {
    try {
      const res = await api.delete('/gdpr', { data: { password } });
      return { success: true, data: res };
    } catch (err) {
      return parseApiError(err, i18n.t('errors.deleteAccountFailed'));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        updateUserProducts,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
