import { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n';
import { api, getErrorMessage } from '../api';

const AuthContext = createContext();

export function parseApiError(err, fallback = i18n.t('errors.generic')) {
  return {
    success: false,
    message: getErrorMessage(err, fallback),
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pending2fa, setPending2fa] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => { if (res?.data?.user) setUser(res.data.user); })
      .catch((err) => { if (err?.response?.status === 401) setUser(null); })
      .finally(() => setLoading(false));
  }, []);

  const loadAuthenticatedUser = async (fallbackUser) => {
    const me = await api.get('/auth/me').catch(() => null);
    const nextUser = me?.data?.user || fallbackUser;
    setPending2fa(false);
    setUser(nextUser);
    return nextUser;
  };

  const handleAuth = async (url, payload, fallbackMessage) => {
    try {
      const res = await api.post(url, payload);
      const authUser = res?.data?.user;
      if (!authUser) return { success: false, message: fallbackMessage };
      if (authUser.requires2fa) {
        setUser(null);
        setPending2fa(true);
        return { success: true, requires2fa: true, data: authUser };
      }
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

  const verify2faLogin = async (code) => {
    try {
      const res = await api.post('/auth/2fa/verify-login', { code });
      if (!res?.data?.user) return { success: false, message: i18n.t('auth.invalidTwoFactorCode') };
      const finalUser = await loadAuthenticatedUser(res.data.user);
      return { success: true, data: finalUser };
    } catch (err) {
      return parseApiError(err, i18n.t('auth.invalidTwoFactorCode'));
    }
  };

  const cancel2faChallenge = () => setPending2fa(false);

  const toggle2FA = async (url, payload, enabled, fallback) => {
    try {
      const res = await api.post(url, payload);
      setUser((prev) => prev && { ...prev, twoFactorEnabled: enabled });
      return { success: true, message: res?.message };
    } catch (err) {
      return parseApiError(err, fallback);
    }
  };

  const enable2FA = (code) =>
    toggle2FA('/auth/2fa/enable', { code }, true, i18n.t('auth.invalidTwoFactorCode'));
  const disable2FA = (payload) =>
    toggle2FA('/auth/2fa/disable', payload, false, i18n.t('errors.disableTwoFactorFailed'));

  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setPending2fa(false);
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
        pending2fa,
        loading,
        login,
        register,
        verify2faLogin,
        cancel2faChallenge,
        enable2FA,
        disable2FA,
        logout,
        updateProfile,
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
