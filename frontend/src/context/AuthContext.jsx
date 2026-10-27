import React, { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, getMe, updateMyProfile as apiUpdateProfile } from '../api/client';

const AuthContext = createContext();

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
          const apiUser = res.data.data;
          const storedAvatar = apiUser.avatarUrl ||
            localStorage.getItem(`user_avatar_${apiUser.id}`) ||
            localStorage.getItem(`user_avatar_${apiUser.email}`) ||
            localStorage.getItem('user_avatar');

          setUser({
            ...apiUser,
            name: `${apiUser.firstName || ''} ${apiUser.lastName || ''}`.trim() || apiUser.username || 'User',
            avatar: storedAvatar || null,
            joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
            stats: { orders: 0, listings: 0, reviews: 0, rating: 0.0 }
          });
        }
      } catch (err) {
        console.warn('Backend auth session check:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    checkAuth();
    return () => { isMounted = false; };
  }, []);

  const login = async (credentials) => {
    try {
      const res = await loginUser({
        email: credentials.email,
        password: credentials.password,
      });

      if (res.ok && res.data?.success) {
        const userData = res.data.data?.user || {};
        const storedAvatar = userData.avatarUrl ||
          localStorage.getItem(`user_avatar_${userData.id}`) ||
          localStorage.getItem(`user_avatar_${userData.email || credentials.email}`) ||
          localStorage.getItem('user_avatar');

        const mergedUser = {
          ...credentials,
          ...userData,
          name: `${userData.firstName || ''} ${userData.lastName || ''}`.trim() || userData.username || credentials.name || credentials.email?.split('@')[0],
          joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          avatar: storedAvatar || null,
          stats: { orders: 0, listings: 0, reviews: 0, rating: 0.0 }
        };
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
  };

  const register = async (regData) => {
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

        const mergedUser = {
          ...regData,
          ...userData,
          name: `${userData.firstName || regData.firstName || ''} ${userData.lastName || regData.lastName || ''}`.trim() || userData.username || regData.username,
          joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          avatar: chosenAvatar,
          stats: { orders: 0, listings: 0, reviews: 0, rating: 0.0 }
        };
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
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user_avatar');
    document.cookie = 'token=; Max-Age=0; path=/;';
  };

  const updateProfile = async (updates) => {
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
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
