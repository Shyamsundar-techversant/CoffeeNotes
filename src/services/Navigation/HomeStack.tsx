import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StaticVariables from '../../preference/StaticVariables';
import CoffeeMenu from '../../modules/CoffeeMenu';
import DrinkDetail from '../../modules/DrinkDetail';
import Home from '../../modules/Home';
import Notes from '../../modules/Notes';
import HeaderTitle from '../../components/Navigation/HeaderTitle';
import Colors from '../../theme/Colors';
import type { HomeStackParamList } from './types';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const renderHomeHeader = () => <HeaderTitle emoji="☕" title="Coffee Corner" />;
const renderNotesHeader = () => <HeaderTitle emoji="📝" title="My Notes" />;
const renderCoffeeMenuHeader = () => <HeaderTitle emoji="📋" title="Our Drinks" />;

export default function HomeStack() {
  return (
    <Stack.Navigator
      initialRouteName={StaticVariables.PAGE_HOME}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen
        name={StaticVariables.PAGE_HOME}
        component={Home}
        options={{
          headerTitle: renderHomeHeader,
        }}
      />
      <Stack.Screen
        name={StaticVariables.PAGE_NOTES}
        component={Notes}
        options={{
          headerTitle: renderNotesHeader,
        }}
      />
      <Stack.Screen
        name={StaticVariables.PAGE_COFFEE_MENU}
        component={CoffeeMenu}
        options={{
          headerTitle: renderCoffeeMenuHeader,
        }}
      />
      <Stack.Screen name={StaticVariables.PAGE_DRINK_DETAIL} component={DrinkDetail} />
    </Stack.Navigator>
  );
}
