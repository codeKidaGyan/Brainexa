import { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user session exists in local storage
    const token = localStorage.getItem('brinexa_token');
    const savedUser = localStorage.getItem('brinexa_user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem('brinexa_token');
        localStorage.removeItem('brinexa_user');
      }
    }
    setLoading(false);
  }, []);

  // 1. Request 6-Digit Verification Code (OTP) to Email
  const sendOtp = async (email, purpose = 'signup') => {
    return await api.sendOtp(email, purpose);
  };

  // 2. Complete Sign Up with 6-Digit Email Verification Code
  const verifySignupOtp = async (name, email, password, otp) => {
    const data = await api.verifySignupOtp(name, email, password, otp);
    if (data.token && data.user) {
      localStorage.setItem('brinexa_token', data.token);
      localStorage.setItem('brinexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  // 3. Passwordless / Gmail 6-Digit OTP Sign In
  const verifyLoginOtp = async (email, otp, provider = 'gmail') => {
    const data = await api.verifyLoginOtp(email, otp, provider);
    if (data.token && data.user) {
      localStorage.setItem('brinexa_token', data.token);
      localStorage.setItem('brinexa_user', JSON.stringify(data.user));
      setUser(data.user);
    }
    return data;
  };

  // 4. Standard Returning User Sign In with Email & Password (No Code Required)
  const login = async (email, password) => {
    const data = await api.login(email, password);
    localStorage.setItem('brinexa_token', data.token);
    localStorage.setItem('brinexa_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  // 5. Sign Out
  const logout = async () => {
    localStorage.removeItem('brinexa_token');
    localStorage.removeItem('brinexa_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      sendOtp,
      verifySignupOtp,
      verifyLoginOtp,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
