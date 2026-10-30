import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { apiloginUser, apiregisterUser, apigetMe, apiUpdateProfile, apideleteGdprAccount, apiUpdatePassword } from '../api/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rely on backend session (GET /api/auth/me) as single source of truth
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const res = await apigetMe();
        if (isMounted && res.ok && res.data?.success && res.data?.data?.user) {
          setUser(res.data.data.user);
        }
      } catch (err) {
        console.warn('Backend auth session check:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    void checkAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const res = await apiloginUser({
        email: credentials.email,
        password: credentials.password,
      });

      if (res.ok && res.data?.success && res.data.data?.user) {
        setUser(res.data.data.user);
        return { success: true, data: res.data.data.user };
      } else {
        const errMsg = res.data?.error?.message || res.data?.message || 'Login failed';
        return { success: false, error: errMsg };
      }
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const register = useCallback(async (regData) => {
    try {
      const res = await apiregisterUser({
        email: regData.email,
        password: regData.password,
        username: regData.username,
        firstName: regData.firstName,
        lastName: regData.lastName,
        gdprConsent: regData.gdprConsent ?? true,
        avatarUrl: regData.avatarUrl || regData.avatar,
      });

      if (res.ok && res.data?.success && res.data.data?.user) {
        setUser(res.data.data.user);
        return { success: true, data: res.data.data.user };
      } else {
        const errMsg = res.data?.error?.message || res.data?.message || 'Registration failed';
        return { success: false, error: errMsg };
      }
    } catch (err) {
      console.error('Registration error:', err);
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    document.cookie = 'token=; Max-Age=0; path=/;';
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : null));
    try {
      await apiUpdateProfile({
        firstName: updates.firstName,
        lastName: updates.lastName,
        bio: updates.bio,
        phone: updates.phone,
        campus: updates.campus || updates.location,
        preferredLanguage: updates.preferredLanguage || 'en',
        avatarUrl: updates.avatarUrl || updates.avatar,
      });
    } catch (err) {
      console.warn('Could not persist profile updates to backend:', err);
    }
  }, []);

  const deleteAccount = useCallback(async (password) => {
    try {
      const res = await apideleteGdprAccount(password);
      if (res.ok && res.data?.success) {
        setUser(null);
        document.cookie = 'token=; Max-Age=0; path=/;';
        return { success: true, data: res.data };
      } else {
        const errMsg = res.data?.message || res.data?.error?.message || 'Failed to delete account';
        return { success: false, error: errMsg };
      }
    } catch (err) {
      console.error('Delete account error:', err);
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const updatePassword = useCallback(async ({ currentPassword, newPassword }) => {
    try {
      const res = await apiUpdatePassword({ currentPassword, newPassword });
      if (res.ok && res.data?.success) {
        return { success: true, data: res.data };
      } else {
        const errMsg = res.data?.message || res.data?.error?.message || 'Failed to update password';
        return { success: false, error: errMsg };
      }
    } catch (err) {
      console.error('Update password error:', err);
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      updateProfile,
      deleteAccount,
      updatePassword,
    }),
    [user, loading, login, register, logout, updateProfile, deleteAccount, updatePassword]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
