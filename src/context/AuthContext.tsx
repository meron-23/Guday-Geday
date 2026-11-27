'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { translations, Language } from '@/lib/translations';

export interface UserProfile {
  id: string;
  bio?: string;
  occupation?: string;
  categories: string;
  area: string;
  avatarUrl?: string;
  providerLevel: 'NEW' | 'VERIFIED' | 'EXPERIENCED' | 'HIGHLY_RATED';
  verificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  verificationDoc?: string;
  completedTasksCount: number;
  ratingAvg: number;
  ratingCount: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  isClient: boolean;
  isProvider: boolean;
  role: 'USER' | 'MODERATOR' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED' | 'BLOCKED';
  phoneVerified: boolean;
  emailVerified: boolean;
  otpCode?: string;
  profile?: UserProfile;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  language: Language;
  t: typeof translations.en;
  roleMode: 'CLIENT' | 'PROVIDER';
  switchRoleMode: () => void;
  toggleLanguage: () => void;
  login: (userData: User) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>('en');
  const [roleMode, setRoleMode] = useState<'CLIENT' | 'PROVIDER'>('CLIENT');

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (data.user) {
        setUser(data.user);
        if (data.user.isProvider && !data.user.isClient) {
          setRoleMode('PROVIDER');
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Failed to fetch auth user', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
    const savedLang = localStorage.getItem('gg_lang') as Language;
    if (savedLang === 'am' || savedLang === 'en') {
      setLanguage(savedLang);
    }
  }, []);

  const toggleLanguage = () => {
    const next = language === 'en' ? 'am' : 'en';
    setLanguage(next);
    localStorage.setItem('gg_lang', next);
  };

  const switchRoleMode = () => {
    setRoleMode((prev) => (prev === 'CLIENT' ? 'PROVIDER' : 'CLIENT'));
  };

  const login = (userData: User) => {
    setUser(userData);
    if (userData.isProvider && !userData.isClient) {
      setRoleMode('PROVIDER');
    } else {
      setRoleMode('CLIENT');
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      window.location.href = '/';
    } catch (err) {
      console.error(err);
    }
  };

  const t = translations[language];

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        language,
        t,
        roleMode,
        switchRoleMode,
        toggleLanguage,
        login,
        logout,
        refreshUser: fetchUser,
      }}
    >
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
