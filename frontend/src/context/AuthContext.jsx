import React, { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    // Check if user data exists in localStorage when the app loads
    const savedUser = localStorage.getItem('cheep_cheep_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });


  // Save user data to localStorage whenever it changes
  React.useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('cheep_cheep_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('cheep_cheep_user');
      }
    } catch (e) {
      console.warn("Could not save user to localStorage.", e);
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
