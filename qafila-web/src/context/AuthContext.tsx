'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as api from '@/lib/api';

interface AuthState {
  user: any | null;
  token: string | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (data: { name: string; phone?: string; email?: string; password: string }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem('qafila_token');
    if (saved) {
      setToken(saved);
      api.getMe(saved).then(setUser).catch(() => localStorage.removeItem('qafila_token'));
    }
    setLoading(false);
  }, []);

  const persist = (t: string, u: any) => {
    localStorage.setItem('qafila_token', t);
    setToken(t);
    setUser(u);
  };

  const login = async (identifier: string, password: string) => {
    const res = await api.login(identifier, password);
    persist(res.accessToken, res.user);
  };

  const register = async (data: { name: string; phone?: string; email?: string; password: string }) => {
    const res = await api.register(data);
    persist(res.accessToken, res.user);
  };

  const logout = () => {
    localStorage.removeItem('qafila_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth يجب أن يُستخدم داخل AuthProvider');
  return ctx;
}
