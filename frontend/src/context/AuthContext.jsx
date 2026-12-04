import { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n';
import {
  apiloginUser,
  apiregisterUser,
  apigetMe,
  apilogoutUser,
  apienable2FA,
  apiverify2FALogin,
  apidisable2FA,
  apiUpdateProfile,
  apideleteGdprAccount,
} from '../api/client';

const AuthContext = createContext();


export function parseApiError(data, fallback = i18n.t('errors.generic')) {
  return {
    success: false,
    message: data?.error?.message || fallback,
  };
}


async function runAuthRequest(apiCall, fallbackMessage, onSuccess) {
  try {
    const res = await apiCall();
    if (res.ok) {
      return await onSuccess(res);
    }
    return parseApiError(res.data, fallbackMessage);
  } catch {
    return { success: false, message: i18n.t('errors.networkError') };
  }
}


export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [pending2fa, setPending2fa] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apigetMe()
      .then((res) => {
        if (res.ok && res.data?.data?.user) setUser(res.data.data.user);
        else if (res.status === 401) setUser(null);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  const loadAuthenticatedUser = async (fallbackUser) => {
    let nextUser = fallbackUser;
    try {
      const meRes = await apigetMe();
      if (meRes.ok && meRes.data?.data?.user) nextUser = meRes.data.data.user;
    } catch {
      /* ignore */
    }
    setPending2fa(false);
    setUser(nextUser);
    return nextUser;
  };


  const handleAuth = async (apiCall, fallbackMessage = i18n.t('errors.loginFailed')) => {
    try {
      const res = await apiCall();
      if (res.ok && res.data?.data?.user) {
        if (res.data.data.user.requires2fa) {
          setUser(null);
          setPending2fa(true);
          return { success: true, requires2fa: true, data: res.data.data.user };
        }
        const finalUser = await loadAuthenticatedUser(res.data.data.user, false);
        return { success: true, data: finalUser };
      }
      return parseApiError(res.data, fallbackMessage);
    } catch {
      return { success: false, message: i18n.t('errors.networkError') };
    }
  };

  const login = (credentials) =>
    handleAuth(() => apiloginUser(credentials), i18n.t('errors.invalidCredentials'));
  const register = (regData) =>
    handleAuth(() => apiregisterUser(regData), i18n.t('errors.registrationFailed'));

  const verify2faLogin = async (code) => {
    try {
      const res = await apiverify2FALogin(code);
      if (res.ok && res.data?.data?.user) {
        const finalUser = await loadAuthenticatedUser(res.data.data.user, true);
        return { success: true, data: finalUser };
      }
      return parseApiError(res.data, i18n.t('auth.invalidTwoFactorCode'));
    } catch {
      return { success: false, message: i18n.t('errors.networkError') };
    }
  };

  const cancel2faChallenge = () => setPending2fa(false);

  const toggle2FA = (apiCall, enabled, fallback) =>
    runAuthRequest(apiCall, fallback, (res) => {
      if (!res.data?.success) return parseApiError(res.data, fallback);
      setUser((prev) => prev && { ...prev, twoFactorEnabled: enabled });
      return { success: true, message: res.data.message };
    });

  const enable2FA = (code) => toggle2FA(() => apienable2FA(code), true, i18n.t('auth.invalidTwoFactorCode'));
  const disable2FA = (payload) => toggle2FA(() => apidisable2FA(payload), false, i18n.t('errors.disableTwoFactorFailed'));

  const logout = async () => {
    await apilogoutUser().catch(() => { });
    setPending2fa(false);
    setUser(null);
  };

  const updateProfile = (updates) =>
    runAuthRequest(() => apiUpdateProfile(updates), i18n.t('errors.updateProfileFailed'), (res) => {
      if (!res.data?.data) return parseApiError(res.data, i18n.t('errors.updateProfileFailed'));
      setUser((prev) => ({ ...prev, ...res.data.data }));
      return { success: true, data: res.data.data };
    });

  const deleteAccount = (password) =>
    runAuthRequest(() => apideleteGdprAccount(password), i18n.t('errors.deleteAccountFailed'), (res) => {
      if (res.data?.success) return { success: true, data: res.data };
      return parseApiError(res.data, i18n.t('errors.deleteAccountFailed'));
    });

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
