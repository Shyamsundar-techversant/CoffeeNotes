import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '../Context/AuthContext';
import RootStack from './RootStack';

export default function Navigation() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <RootStack />
      </NavigationContainer>
    </AuthProvider>
  );
}
