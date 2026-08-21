import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { jwtDecode } from 'jwt-decode';
import toast from 'react-hot-toast';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-login on app load: verify stored token is still valid
  useEffect(() => {
    const token = localStorage.getItem('br_token');
    const savedUser = localStorage.getItem('br_user');
    if (token && savedUser) {
      try {
        const decoded = jwtDecode(token);
        if (decoded.exp * 1000 > Date.now()) {
          setUser(JSON.parse(savedUser));
        } else {
          localStorage.removeItem('br_token');
          localStorage.removeItem('br_user');
        }
      } catch {
        localStorage.removeItem('br_token');
        localStorage.removeItem('br_user');
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (email, password, rememberMe = false) => {
    const { data } = await api.post('/auth/login', { email, password, rememberMe });
    localStorage.setItem('br_token', data.token);
    localStorage.setItem('br_user', JSON.stringify(data.user));
    setUser(data.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data.user;
  }, []);

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('br_token', data.token);
    localStorage.setItem('br_user', JSON.stringify(data.user));
    setUser(data.user);
    toast.success(data.message || 'Account created successfully!');
    return data.user;
  }, []);

  const forgotPassword = useCallback(async (email) => {
    const { data } = await api.post('/auth/forgot-password', { email });
    toast.success(data.message || 'Reset link sent to your email');
    return data;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('br_token');
    localStorage.removeItem('br_user');
    setUser(null);
    toast.success('Logged out successfully');
  }, []);

  // Merges partial fields (e.g. after a profile edit) into the stored user
  // so the UI reflects changes immediately without a full re-login.
  const updateUser = useCallback((partial) => {
    setUser((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem('br_user', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, forgotPassword, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
