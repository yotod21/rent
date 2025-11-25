import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/mockApi';

interface User {
  id: string;
  name: string;
  email?: string;
  role: 'admin' | 'customer';
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (role: 'admin' | 'customer', credentials: any) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check local storage for existing session
    const storedUser = localStorage.getItem('rentmaster_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (role: 'admin' | 'customer', credentials: any) => {
    let userData;
    if (role === 'admin') {
      const res = await api.login(credentials.username, credentials.password);
      userData = { id: 'admin-1', name: res.user.name, role: 'admin' as const };
    } else {
      const res = await api.loginCustomer(credentials.email, credentials.password);
      userData = { id: res.user.id, name: res.user.fullName, email: res.user.email, role: 'customer' as const };
    }
    
    setUser(userData);
    localStorage.setItem('rentmaster_user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('rentmaster_user');
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};