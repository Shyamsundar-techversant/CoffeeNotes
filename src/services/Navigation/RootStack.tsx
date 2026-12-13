import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import StaticVariables from '../../preference/StaticVariables';
import CoffeeMenu from '../../modules/CoffeeMenu';
import DrinkDetail from '../../modules/DrinkDetail';
import FoodMenu from '../../modules/FoodMenu';
import Notes from '../../modules/Notes';
import RecipeDetail from '../../modules/RecipeDetail';
import HeaderTitle from '../../components/Navigation/HeaderTitle';
import Colors from '../../theme/Colors';
import DrawerStack from './DrawerStack';
import type { RootStackParamList } from './types';
import Login from '../../modules/Login';
import { useAuth } from '../Context/AuthContext';

const Stack = createNativeStackNavigator<RootStackParamList>();

const notesIcon = require('../../../assets/notes.png');
const coffeeIcon = require('../../../assets/coffee.png');

const renderNotesHeader = () => <HeaderTitle image={notesIcon} title="My Notes" />;
const renderCoffeeMenuHeader = () => <HeaderTitle image={coffeeIcon} title="Our Drinks" />;

export default function RootStack() {
  const { token, isLoading } = useAuth();
  const isAuthenticated = Boolean(token);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={Colors.primary} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      key={isAuthenticated ? 'authenticated' : 'unauthenticated'}
      initialRouteName={isAuthenticated ? StaticVariables.PAGE_DRAWER : StaticVariables.PAGE_LOGIN}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      {isAuthenticated ? (
        <Stack.Group>
          <Stack.Screen
            name={StaticVariables.PAGE_DRAWER}
            component={DrawerStack}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name={StaticVariables.PAGE_COFFEE_MENU}
            component={CoffeeMenu}
            options={{ headerTitle: renderCoffeeMenuHeader }}
          />
          <Stack.Screen
            name={StaticVariables.PAGE_NOTES}
            component={Notes}
            options={{ headerTitle: renderNotesHeader }}
          />
          <Stack.Screen name={StaticVariables.PAGE_DRINK_DETAIL} component={DrinkDetail} />
          <Stack.Screen
            name={StaticVariables.PAGE_FOOD_MENU}
            component={FoodMenu}
            options={{ title: 'Food Menu' }}
          />
          <Stack.Screen name={StaticVariables.PAGE_RECIPE_DETAIL} component={RecipeDetail} />
        </Stack.Group>
      ) : (
        <Stack.Screen
          name={StaticVariables.PAGE_LOGIN}
          component={Login}
          options={{ headerShown: false }}
        />
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    alignItems: 'center',
    backgroundColor: Colors.background,
    flex: 1,
    justifyContent: 'center',
  },
});
