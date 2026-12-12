import { createContext, useContext, useState } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });

  const saveSession = (data) => {
    const userInfo = {
      kullaniciId: data.kullaniciId,
      kullaniciAdi: data.kullaniciAdi,
      rol: data.rol, // 'misafir' | 'resepsiyon' | 'yonetici'
      iliskiliId: data.iliskiliId,
      adSoyad: data.adSoyad,
    };
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(userInfo));
    setUser(userInfo);
    return userInfo;
  };

  const login = async (kullaniciAdi, sifre) => {
    const { data } = await api.post('/auth/login', { kullaniciAdi, sifre });
    return saveSession(data);
  };

  const register = async (form) => {
    const { data } = await api.post('/auth/register', form);
    return saveSession(data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}