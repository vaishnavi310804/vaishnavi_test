import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './hooks/useAuth';
import { CartProvider } from './hooks/useCart';
import RootNavigator from './navigation/RootNavigator';
import { StatusBar } from 'expo-status-bar';

export default function App() {
  return (
    <NavigationContainer>
      <AuthProvider>
        <CartProvider>
            <RootNavigator />
            <StatusBar style="auto" />
        </CartProvider>
      </AuthProvider>
    </NavigationContainer>
  );
}