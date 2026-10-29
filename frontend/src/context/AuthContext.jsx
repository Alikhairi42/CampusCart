import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { loginUser, registerUser, getMe, updateMyProfile as apiUpdateProfile } from '../api/client';

const AuthContext = createContext();

function resolveUserSession(userData = {}, extra = {}, fallbackAvatar = null) {
  const email = extra.email || userData.email;
  const storedAvatar = fallbackAvatar || userData.avatarUrl ||
    (userData.id ? localStorage.getItem(`user_avatar_${userData.id}`) : null) ||
    (email ? localStorage.getItem(`user_avatar_${email}`) : null) ||
    localStorage.getItem('user_avatar') || null;

  const rawName = `${userData.firstName || extra.firstName || ''} ${userData.lastName || extra.lastName || ''}`.trim();
  const name = rawName || userData.username || extra.name || extra.username || (email ? email.split('@')[0] : 'User');

  return {
    ...extra,
    ...userData,
    name,
    avatar: storedAvatar,
    joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    stats: { orders: 0, listings: 0, reviews: 0, rating: 0.0 }
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Rely on backend session (GET /api/auth/me) as single source of truth
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const res = await getMe();
        if (isMounted && res.ok && res.data?.success && res.data?.data) {
          setUser(resolveUserSession(res.data.data));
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
      const res = await loginUser({
        email: credentials.email,
        password: credentials.password,
      });

      if (res.ok && res.data?.success) {
        const userData = res.data.data?.user || {};
        const mergedUser = resolveUserSession(userData, credentials);
        setUser(mergedUser);
        return { success: true, data: mergedUser };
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
      const res = await registerUser({
        email: regData.email,
        password: regData.password,
        username: regData.username || regData.email?.split('@')[0] || `user_${Date.now()}`,
        firstName: regData.firstName || 'Student',
        lastName: regData.lastName || 'User',
        gdprConsent: regData.gdprConsent ?? true,
      });

      if (res.ok && res.data?.success) {
        const userData = res.data.data?.user || {};
        const chosenAvatar = regData.avatar || 'https://api.dicebear.com/9.x/adventurer/svg?seed=Felix&backgroundColor=b6e3f4';
        
        localStorage.setItem('user_avatar', chosenAvatar);
        if (userData.id) localStorage.setItem(`user_avatar_${userData.id}`, chosenAvatar);
        if (regData.email) localStorage.setItem(`user_avatar_${regData.email}`, chosenAvatar);

        const mergedUser = resolveUserSession(userData, regData, chosenAvatar);
        setUser(mergedUser);
        return { success: true, data: mergedUser };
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
    localStorage.removeItem('user_avatar');
    document.cookie = 'token=; Max-Age=0; path=/;';
  }, []);

  const updateProfile = useCallback(async (updates) => {
    setUser(prev => {
      const next = { ...prev, ...updates };
      if (updates.avatar) {
        localStorage.setItem('user_avatar', updates.avatar);
        if (next.id) localStorage.setItem(`user_avatar_${next.id}`, updates.avatar);
        if (next.email) localStorage.setItem(`user_avatar_${next.email}`, updates.avatar);
      }
      return next;
    });
    try {
      await apiUpdateProfile({
        firstName: updates.firstName || updates.name?.split(' ')[0],
        lastName: updates.lastName || updates.name?.split(' ').slice(1).join(' '),
        bio: updates.bio,
        phone: updates.phone,
        campus: updates.campus || updates.location,
        preferredLanguage: updates.preferredLanguage || 'en',
        avatarUrl: updates.avatar,
      });
    } catch (err) {
      console.warn('Could not persist profile updates to backend:', err);
    }
  }, []);

  const contextValue = useMemo(
    () => ({ user, loading, login, register, logout, updateProfile }),
    [user, loading, login, register, logout, updateProfile]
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
