import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

const setCookie = (name, value, days = 7) => {
  const date = new Date();
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = "; expires=" + date.toUTCString();
  document.cookie = name + "=" + encodeURIComponent(value) + expires + "; path=/";
};

const getCookie = (name) => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return decodeURIComponent(c.substring(nameEQ.length, c.length));
  }
  return null;
};

const eraseCookie = (name) => {
  document.cookie = name + '=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Check if user data exists in cookies when the app loads
    const savedUser = getCookie('compus_cart_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });


  // Save user data to cookies whenever it changes
  React.useEffect(() => {
    try {
      if (user) {
        setCookie('compus_cart_user', JSON.stringify(user));
      } else {
        eraseCookie('compus_cart_user');
      }
    } catch (e) {
      console.warn("Could not save user to cookies.", e);
    }
  }, [user]);

  const login = (userData) => {
    setUser({
      ...userData,
      joinDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      avatar: null,
      stats: { orders: 0, listings: 0, reviews: 0, rating: 0.0 }
    });
    return { success: true };
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (updates) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  // Hardcoded to 1 for now, waiting for Backend developer to connect this to real database count
  const totalUsers = 1;

  return (
    <AuthContext.Provider value={{ user, login, logout, updateProfile, totalUsers }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
