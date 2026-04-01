import { useRouter } from 'expo-router';
import React, { createContext, ReactNode, useContext, useState } from 'react';
import { login as apiLogin } from '../services/api';
import { UserProfile, UserRole } from '../types/models';

interface AuthState {
  user: UserProfile | null;
  role: UserRole;
  loading: boolean;
  error: string | null;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: 'farmer' | 'buyer') => Promise<void>;
  logout: () => void;
  setRole: (role: 'farmer' | 'buyer') => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [role, setRole] = useState<UserRole>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);

    try {
      const { profile, role: detectedRole } = await apiLogin(email, password);
      setRole(detectedRole);
      setUser(profile);
      const targetPath = detectedRole === 'farmer' ? '/(farmer)/home' : '/(buyer)/home';
      router.push(targetPath as never);
    } catch (e: any) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (name: string, email: string, password: string, registerRole: 'farmer' | 'buyer') => {
    setLoading(true);
    setError(null);

    try {
      if (!name || !email || !password) throw new Error('Please complete registration fields.');
      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        name,
        email,
        role: registerRole,
        location: 'Nairobi',
      };
      setRole(registerRole);
      setUser(newUser);
      const targetPath = registerRole === 'farmer' ? '/(farmer)/home' : '/(buyer)/home';
      router.push(targetPath as never);
    } catch (e: any) {
      setError(e.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    setError(null);
    router.push('/(auth)' as never);
  };

  return (
    <AuthContext.Provider value={{ user, role, loading, error, login, register, logout, setRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
