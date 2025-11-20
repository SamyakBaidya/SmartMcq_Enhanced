import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '@/lib/api';
import type { User, AuthResponse } from '@shared/types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth
    const storedToken = localStorage.getItem('smartmcq_token');
    const storedUser = localStorage.getItem('smartmcq_user');

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }

    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    const response: AuthResponse = await api.login({ email, password });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('smartmcq_token', response.token);
    localStorage.setItem('smartmcq_user', JSON.stringify(response.user));
  };

  const register = async (name: string, email: string, password: string) => {
    const response: AuthResponse = await api.register({ name, email, password });
    setToken(response.token);
    setUser(response.user);
    localStorage.setItem('smartmcq_token', response.token);
    localStorage.setItem('smartmcq_user', JSON.stringify(response.user));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('smartmcq_token');
    localStorage.removeItem('smartmcq_user');
  };

  const refreshProfile = async () => {
    if (!token) return;
    const updatedUser = await api.getProfile();
    setUser(updatedUser);
    localStorage.setItem('smartmcq_user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
