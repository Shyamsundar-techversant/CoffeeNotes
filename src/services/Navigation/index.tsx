import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import TabStack from './TabStack';

export default function Navigation() {
  return (
    <NavigationContainer>
      <TabStack />
    </NavigationContainer>
  );
}
