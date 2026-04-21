"use client";
import React, { createContext, useContext, useEffect, useState } from "react";

interface User {
  id: string;
  email: string;
  name?: string;
  avatarUrl?: string;
  university?: string;
  department?: string;
  level?: string;
  xp: number;
  userLevel: number;
  role: string;
  subscription?: { plan: string; status: string };
  badges?: Array<{ badge: { key: string; name: string; icon: string } }>;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const STORAGE_KEY = "projectgenie_auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const { user: storedUser, token: storedToken } = JSON.parse(stored);
        if (storedToken && storedUser) {
          setUser(storedUser);
          setToken(storedToken);
        }
      }
    } catch {
      // ignore
    }
    setLoading(false);
  }, []);

  // Persist to localStorage on change
  useEffect(() => {
    if (user && token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user, token]);

  const login = async (email: string, password: string) => {
    const { authApi } = await import("./api");
    const { user: loggedInUser, token: newToken } = await authApi.login({ email, password });
    setUser(loggedInUser);
    setToken(newToken);
  };

  const register = async (email: string, password: string, name?: string) => {
    const { authApi } = await import("./api");
    const { user: newUser, token: newToken } = await authApi.register({ email, password, name });
    setUser(newUser);
    setToken(newToken);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const updateUser = (data: Partial<User>) => {
    setUser((prev) => prev ? { ...prev, ...data } : null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
