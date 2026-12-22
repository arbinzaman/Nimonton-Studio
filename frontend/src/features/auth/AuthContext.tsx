'use client';

import * as React from 'react';
import { apiRequest, setCsrfToken } from '@/lib/apiClient';
import type { OwnerProfile } from '@/types';

interface RegisterPayload {
  name: string;
  email: string;
  phone?: string;
  password: string;
}

interface AuthContextValue {
  owner: OwnerProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  refreshSession: () => Promise<OwnerProfile | null>;
  login: (email: string, password: string) => Promise<OwnerProfile>;
  register: (payload: RegisterPayload) => Promise<OwnerProfile>;
  logout: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [owner, setOwner] = React.useState<OwnerProfile | null>(null);
  const [loading, setLoading] = React.useState(true);

  const refreshSession = React.useCallback(async (): Promise<OwnerProfile | null> => {
    try {
      const data = await apiRequest<{ owner: OwnerProfile; csrfToken: string }>('/auth/me');
      setCsrfToken(data.csrfToken);
      setOwner(data.owner);
      return data.owner;
    } catch {
      setCsrfToken(null);
      setOwner(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = React.useCallback(async (email: string, password: string) => {
    const data = await apiRequest<{ owner: OwnerProfile; csrfToken: string }>('/auth/login', {
      method: 'POST',
      body: { email, password },
      skipAuthCsrf: true,
    });
    setCsrfToken(data.csrfToken);
    setOwner(data.owner);
    return data.owner;
  }, []);

  const register = React.useCallback(async (payload: RegisterPayload) => {
    const data = await apiRequest<{ owner: OwnerProfile; csrfToken: string }>('/auth/register', {
      method: 'POST',
      body: payload,
      skipAuthCsrf: true,
    });
    setCsrfToken(data.csrfToken);
    setOwner(data.owner);
    return data.owner;
  }, []);

  const logout = React.useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST', skipAuthCsrf: true });
    } finally {
      setCsrfToken(null);
      setOwner(null);
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      owner,
      loading,
      isAuthenticated: Boolean(owner),
      isAdmin: owner?.role === 'admin',
      refreshSession,
      login,
      register,
      logout,
    }),
    [owner, loading, refreshSession, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
