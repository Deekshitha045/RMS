import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem('school-receipt-token'));
  const [user, setUser] = useState(() => {
    const stored = sessionStorage.getItem('school-receipt-user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (token) {
      sessionStorage.setItem('school-receipt-token', token);
    } else {
      sessionStorage.removeItem('school-receipt-token');
    }
  }, [token]);

  useEffect(() => {
    if (user) {
      sessionStorage.setItem('school-receipt-user', JSON.stringify(user));
    } else {
      sessionStorage.removeItem('school-receipt-user');
    }
  }, [user]);

  const value = useMemo(() => ({
    token,
    user,
    login: async (username, password) => {
      const response = await api.post('/auth/login', { username, password });
      setToken(response.data.token);
      setUser(response.data.user);
      return response.data;
    },
    logout: () => {
      setToken(null);
      setUser(null);
    }
  }), [token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}