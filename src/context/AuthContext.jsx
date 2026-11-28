import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setTokens, clearTokens, getAccessToken } from '../api/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('findit_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // Initialize auth on load
  useEffect(() => {
    const checkAuth = async () => {
      const token = getAccessToken();
      if (token) {
        try {
          const data = await api.get('/auth/me');
          setUser(data.user);
          localStorage.setItem('findit_user', JSON.stringify(data.user));
        } catch (err) {
          console.warn('Session expired or invalid:', err.message);
          setUser(null);
          clearTokens();
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    };

    checkAuth();

    // Listen for custom logout events from apiClient
    const handleLogoutEvent = () => {
      setUser(null);
    };
    window.addEventListener('auth-logout', handleLogoutEvent);
    return () => window.removeEventListener('auth-logout', handleLogoutEvent);
  }, []);

  // Login handler
  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    localStorage.setItem('findit_user', JSON.stringify(data.user));
    return data.user;
  };

  // Register handler
  const register = async (userData) => {
    const data = await api.post('/auth/register', userData);
    setTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    localStorage.setItem('findit_user', JSON.stringify(data.user));
    return data.user;
  };

  // Logout handler
  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('findit_refresh_token');
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
