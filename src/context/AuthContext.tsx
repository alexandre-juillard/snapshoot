import React, { createContext, useContext, useState } from 'react';
import { User } from '../types';
import { loginUser, registerUser, getUserById } from '../services/fakeApi';

interface AuthCtx {
  currentUser: User | null;
  login: (email: string, password: string) => User;
  register: (email: string, username: string, password: string) => User;
  logout: () => void;
  refreshUser: () => void;
}

const AuthContext = createContext<AuthCtx | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const storedId = sessionStorage.getItem('snapshoot_user');
  const [currentUser, setCurrentUser] = useState<User | null>(
    storedId ? (getUserById(storedId) ?? null) : null
  );

  const login = (email: string, password: string): User => {
    const user = loginUser(email, password);
    sessionStorage.setItem('snapshoot_user', user.id);
    setCurrentUser(user);
    return user;
  };

  const register = (email: string, username: string, password: string): User => {
    const user = registerUser(email, username, password);
    sessionStorage.setItem('snapshoot_user', user.id);
    setCurrentUser(user);
    return user;
  };

  const logout = () => {
    sessionStorage.removeItem('snapshoot_user');
    setCurrentUser(null);
  };

  const refreshUser = () => {
    if (currentUser) {
      const updated = getUserById(currentUser.id);
      if (updated) setCurrentUser({ ...updated });
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthCtx => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
