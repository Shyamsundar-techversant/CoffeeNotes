import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StaticVariables from '../../preference/StaticVariables';
import CoffeeMenu from '../../modules/CoffeeMenu';
import DrinkDetail from '../../modules/DrinkDetail';
import Home from '../../modules/Home';
import Notes from '../../modules/Notes';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStack() {
  return (
    <Stack.Navigator
      initialRouteName={StaticVariables.PAGE_HOME}
      screenOptions={{
        headerStyle: { backgroundColor: '#211817' },
        headerTintColor: '#F8EBDD',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: '#211817' },
      }}
    >
      <Stack.Screen
        name={StaticVariables.PAGE_HOME}
        component={Home}
        options={{ headerShown: false }}
      />
      <Stack.Screen name={StaticVariables.PAGE_NOTES} component={Notes} />
      <Stack.Screen name={StaticVariables.PAGE_COFFEE_MENU} component={CoffeeMenu} />
      <Stack.Screen name={StaticVariables.PAGE_DRINK_DETAIL} component={DrinkDetail} />
    </Stack.Navigator>
  );
}
