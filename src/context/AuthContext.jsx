import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, getProfile, updateProfile as apiUpdateProfile } from '../services/apiService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      const token = localStorage.getItem('bt_token');
      if (token) {
        try {
          const user = await getProfile();
          setCurrentUser(user);
          setIsAuthenticated(true);
        } catch {
          localStorage.removeItem('bt_token');
        }
      }
      setIsLoading(false);
    };
    restore();
  }, []);

  const login = async (email, password) => {
    try {
      const data = await apiLogin(email, password);
      setCurrentUser(data.user);
      setIsAuthenticated(true);
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Invalid email or password.';
      return { success: false, message };
    }
  };

  const logout = () => {
    localStorage.removeItem('bt_token');
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const updateProfile = async (updates) => {
    const updated = await apiUpdateProfile(updates);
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
