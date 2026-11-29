import { createContext, useContext, useState, useEffect } from 'react';
import {
  apiloginUser,
  apiregisterUser,
  apigetMe,
  apilogoutUser,
  apiUpdateProfile,
  apideleteGdprAccount,
} from '../api/client';

const AuthContext = createContext();

export function parseApiError(data, fallback = 'An unexpected error occurred. Please try again.') {
  const message = data?.error?.message || fallback;
  return {
    success: false,
    message,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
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

  const handleAuth = async (apiCall, fallbackMessage = 'Authentication failed. Please try again.') => {
    try {
      const res = await apiCall();
      if (res.ok && res.data?.data?.user) {

        if (res.data.data.user.requires2fa) {
          setUser(res.data.data.user);
          return { success: true, data: res.data.data.user };
        }

        try {
          const meRes = await apigetMe();
          if (meRes.ok && meRes.data?.data?.user) {
            setUser(meRes.data.data.user);
            return { success: true, data: meRes.data.data.user };
          }
        } catch {
          /* ignore */
        }

        setUser(res.data.data.user);
        return { success: true, data: res.data.data.user };
      }
      return { success: false, ...parseApiError(res.data, fallbackMessage) };
    } catch {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  };

  const login = (credentials) =>
    handleAuth(() => apiloginUser(credentials), 'Invalid email or password');
  const register = (regData) =>
    handleAuth(() => apiregisterUser(regData), 'Registration failed. Please check your details.');

  const logout = async () => {
    try {
      await apilogoutUser();
    } catch {
      /* ignore */
    } finally {
      setUser(null);
    }
  };

  const updateProfile = async (updates) => {
    try {
      const res = await apiUpdateProfile(updates);
      if (res.ok && res.data?.data) {
        setUser((prev) => ({ ...prev, ...res.data.data }));
        return { success: true, data: res.data.data };
      }
      return {
        success: false,
        ...parseApiError(res.data, 'Failed to update profile. Please try again.'),
      };
    } catch {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  };

  const deleteAccount = async (password) => {
    try {
      const res = await apideleteGdprAccount(password);
      if (res.ok && res.data?.success) return { success: true, data: res.data };
      return {
        success: false,
        ...parseApiError(res.data, 'Failed to delete account. Please try again.'),
      };
    } catch {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, updateProfile, deleteAccount }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}