import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  apiRequest,
  getStoredTokens,
  setStoredTokens,
  clearStoredTokens,
} from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initSession = async () => {
      const { accessToken } = getStoredTokens();
      if (!accessToken) {
        setLoading(false);
        return;
      }
      try {
        const { data } = await apiRequest('/auth/me');
        setUser(data.user);
      } catch {
        clearStoredTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    const handleExpired = () => setUser(null);
    window.addEventListener('tf:session-expired', handleExpired);
    return () => window.removeEventListener('tf:session-expired', handleExpired);
  }, []);

  const register = async ({ name, email, password }) => {
    const { data } = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    setStoredTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const login = async ({ email, password }) => {
    const { data } = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredTokens(data.accessToken, data.refreshToken);
    setUser(data.user);
    return data.user;
  };

  const updateProfile = async (updates) => {
    const { data } = await apiRequest('/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      const { refreshToken } = getStoredTokens();
      await apiRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Proceed with local cleanup even if network fails
    } finally {
      clearStoredTokens();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'ADMIN',
        register,
        login,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
