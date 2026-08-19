'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { loginUser, User } from './api';

export type RoleType = 'STUDENT' | 'LAB_TUTOR' | 'LAB_TECHNICIAN' | 'ADMIN';

interface AuthContextType {
  user: User | null;
  token: string | null;
  activeRole: RoleType;
  switchRole: (role: RoleType) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEMO_EMAILS: Record<RoleType, string> = {
  STUDENT: 'student@tut.ac.za',
  LAB_TUTOR: 'tutor@tut.ac.za',
  LAB_TECHNICIAN: 'tech@tut.ac.za',
  ADMIN: 'admin@tut.ac.za',
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [activeRole, setActiveRole] = useState<RoleType>('STUDENT');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Initialize with student demo login on mount
  useEffect(() => {
    switchRole('STUDENT').finally(() => setIsLoading(false));
  }, []);

  const switchRole = async (role: RoleType) => {
    setIsLoading(true);
    try {
      const email = DEMO_EMAILS[role];
      const res = await loginUser(email, 'password123');
      setUser(res.user);
      setToken(res.token);
      setActiveRole(role);
      if (typeof window !== 'undefined') {
        localStorage.setItem('tut_auth_token', res.token);
        localStorage.setItem('tut_active_role', role);
      }
    } catch (err) {
      console.error(`Failed to login demo user for role ${role}:`, err);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('tut_auth_token');
      localStorage.removeItem('tut_active_role');
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, activeRole, switchRole, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
