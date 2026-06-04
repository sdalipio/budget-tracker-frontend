// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { getUser, initUser, initCategories } from '../services/localStorage';
import { seedData } from '../data/seedData';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize defaults on first load
    initUser();
    initCategories();
    seedData();

    // Check if already logged in
    const session = sessionStorage.getItem('bt_session');
    if (session) {
      const user = getUser();
      if (user) {
        setCurrentUser(user);
        setIsAuthenticated(true);
      }
    }
    setIsLoading(false);
  }, []);

  const login = (email, password) => {
    const user = getUser();
    if (!user) return { success: false, message: 'No user found.' };

    if (user.email === email && user.password === password) {
      setCurrentUser(user);
      setIsAuthenticated(true);
      sessionStorage.setItem('bt_session', 'true');
      return { success: true };
    }

    return { success: false, message: 'Invalid email or password.' };
  };

  const logout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    sessionStorage.removeItem('bt_session');
  };

  const updateProfile = (updates) => {
    const user = getUser();
    const updated = { ...user, ...updates };
    localStorage.setItem('bt_user', JSON.stringify(updated));
    setCurrentUser(updated);
  };

  return (
    <AuthContext.Provider value={{
      isAuthenticated,
      currentUser,
      isLoading,
      login,
      logout,
      updateProfile,
    }}>
      {!isLoading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}