import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginUser, registerUser, getMe } from '../api/auth.api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      if (storedToken) {
        setToken(storedToken);
        const response = await getMe();
        if (response.success) {
            setUser(response.data);
        }
      }
    } catch (error) {
      console.log('Failed to load user', error);
      await AsyncStorage.removeItem('token');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await loginUser(email, password);
    // Response structure: { success: true, data: { token: '...', ...user } }
    if (response.success && response.data?.token) {
        await AsyncStorage.setItem('token', response.data.token);
        setToken(response.data.token);
        setUser(response.data); // Login usually returns user info too
    }
    return response;
  };

  const register = async (name, email, password) => {
    const response = await registerUser(name, email, password);
    if (response.success && response.data?.token) {
        await AsyncStorage.setItem('token', response.data.token);
        setToken(response.data.token);
        setUser(response.data);
    }
    return response;
  };

  const logout = async () => {
    try {
        await AsyncStorage.removeItem('token');
    } catch (error) {
        console.error('Logout error:', error);
    }
    setToken(null);
    setUser(null);
  };

  const updateProfileLocal = (updatedUser) => {
      setUser(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateProfileLocal }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
