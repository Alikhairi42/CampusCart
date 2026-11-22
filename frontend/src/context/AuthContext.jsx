import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  apiloginUser,
  apiregisterUser,
  apigetMe,
  apiUpdateProfile,
  apideleteGdprAccount,
  apiUpdatePassword,
} from '../api/client';

const AuthContext = createContext();

const STORAGE_USER_KEY = 'campus_cart_user';

export const ERROR_CODE_TO_I18N = {};

export function getErrorI18nKey(code, fallbackKey = 'errors.generic') {
  if (!code) return fallbackKey;
  return `errors.${code.toLowerCase().replace(/_([a-z])/g, (_, l) => l.toUpperCase())}`;
}

export function parseApiError(data, fallbackKey = 'errors.generic') {
  const err = data?.error;
  const code = err?.code;

  return {
    code,
    i18nKey: getErrorI18nKey(code, fallbackKey),
    message: err?.message || null,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem(STORAGE_USER_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apigetMe()
      .then((res) => {
        if (res.ok && res.data?.data?.user) {
          const authUser = res.data.data.user;
          setUser(authUser);
          try {
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authUser));
          } catch {
            /* ignore storage error */
          }
        } else if (res.status === 401) {
          setUser(null);
          try {
            localStorage.removeItem(STORAGE_USER_KEY);
          } catch {
            /* ignore storage error */
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleAuth = async (apiCall, fallbackKey) => {
    try {
      const res = await apiCall();
      if (res.ok && res.data?.data?.user) {
        const authUser = res.data.data.user;
        setUser(authUser);
        try {
          localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(authUser));
        } catch {
          /* ignore storage error */
        }
        return { success: true, data: authUser };
      }
      return { success: false, ...parseApiError(res.data, fallbackKey) };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
    }
  };

  const login = (credentials) => handleAuth(() => apiloginUser(credentials), 'errors.loginFailed');
  const register = (regData) => handleAuth(() => apiregisterUser(regData), 'errors.registrationFailed');

  const logout = () => {
    setUser(null);
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      /* ignore storage error */
    }
    document.cookie = 'token=; Max-Age=0; path=/;';
  };

  const updateProfile = async (updates) => {
    try {
      const res = await apiUpdateProfile(updates);
      if (res.ok && res.data?.data) {
        const updatedUser = res.data.data;
        setUser((prev) => {
          const next = { ...prev, ...updatedUser };
          try {
            localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(next));
          } catch {
            /* ignore storage error */
          }
          return next;
        });
        return { success: true, data: updatedUser };
      }
      return { success: false, ...parseApiError(res.data, 'errors.updateProfileFailed') };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
    }
  };

  const updatePassword = async (passwordData) => {
    try {
      const res = await apiUpdatePassword(passwordData);
      if (res.ok && res.data?.success) {
        return { success: true, data: res.data };
      }
      return { success: false, ...parseApiError(res.data, 'errors.updatePasswordFailed') };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
    }
  };

  const deleteAccount = async (password) => {
    try {
      const res = await apideleteGdprAccount(password);
      if (res.ok && res.data?.success) {
        if (!res.data?.pendingConfirmation) {
          setUser(null);
          try {
            localStorage.removeItem(STORAGE_USER_KEY);
          } catch {
            /* ignore storage error */
          }
        }
        return { success: true, data: res.data };
      }
      return { success: false, ...parseApiError(res.data, 'errors.deleteAccountFailed') };
    } catch {
      return { success: false, i18nKey: 'errors.networkError' };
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
        updatePassword,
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
