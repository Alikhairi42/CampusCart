import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { 
  apiloginUser, 
  apiregisterUser, 
  apigetMe, 
  apiUpdateProfile, 
  apideleteGdprAccount, 
  apiUpdatePassword 
} from '../api/client';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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
    return () => { isMounted = false; };
  }, []);

  const login = useCallback(async (credentials) => {
    try {
      const res = await apiloginUser(credentials);
      if (res.ok && res.data?.success && res.data.data?.user) {
        setUser(res.data.data.user);
        return { success: true, data: res.data.data.user };
      }
      return { success: false, error: res.data?.error?.message || res.data?.message || 'Login failed' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const register = useCallback(async (regData) => {
    try {
      const res = await apiregisterUser(regData);
      if (res.ok && res.data?.success && res.data.data?.user) {
        setUser(res.data.data.user);
        return { success: true, data: res.data.data.user };
      }
      return { success: false, error: res.data?.error?.message || res.data?.message || 'Registration failed' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('user_avatar');
    document.cookie = 'token=; Max-Age=0; path=/;';
  }, []);

  const updateProfile = useCallback(async (updates) => {
    try {
      const res = await apiUpdateProfile(updates);

      if (res.ok && res.data?.success) {
        const updatedUser = res.data.data?.user || res.data.data;
        setUser((prev) => ({ ...prev, ...updatedUser }));
        return { success: true, data: updatedUser };
      }
      return { success: false, error: res.data?.message || 'Failed to update profile' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const deleteAccount = useCallback(async (password) => {
    try {
      const res = await apideleteGdprAccount(password);
      if (res.ok && res.data?.success) {
        setUser(null);
        return { success: true, data: res.data };
      }
      return { success: false, error: res.data?.message || 'Failed to delete account' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const updatePassword = useCallback(async (passwordData) => {
    try {
      const res = await apiUpdatePassword(passwordData);
      if (res.ok && res.data?.success) {
        return { success: true, data: res.data };
      }
      return { success: false, error: res.data?.message || 'Failed to update password' };
    } catch (err) {
      return { success: false, error: err.message || 'Network error' };
    }
  }, []);

  const contextValue = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile, deleteAccount, updatePassword }),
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