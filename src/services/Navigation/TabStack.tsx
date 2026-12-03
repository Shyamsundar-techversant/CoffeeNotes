import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import StaticVariables from '../../preference/StaticVariables';
import HeaderTitle from '../../components/Navigation/HeaderTitle';
import Offers from '../../modules/Offers';
import Profile from '../../modules/Profile';
import { offers } from '../../models/data/offers';
import Colors from '../../theme/Colors';
import type { MainTabParamList } from './types';
import HomeStack from './HomeStack';

const Tab = createBottomTabNavigator<MainTabParamList>();

const renderOffersHeader = () => <HeaderTitle emoji="🏷️" title="Today's Offers" />;
const renderProfileHeader = () => <HeaderTitle emoji="👤" title="My Account" />;
const renderHomeIcon = () => <Text>🏠</Text>;
const renderOffersIcon = () => <Text>🏷️</Text>;
const renderProfileIcon = () => <Text>👤</Text>;

export default function TabStack() {
  return (
    <Tab.Navigator
      initialRouteName={StaticVariables.PAGE_HOME_TAB}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: Colors.tabBar, borderTopColor: Colors.border },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarBadgeStyle: { backgroundColor: Colors.primary, color: Colors.onPrimary },
      }}
    >
      <Tab.Screen
        name={StaticVariables.PAGE_HOME_TAB}
        component={HomeStack}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          tabBarIcon: renderHomeIcon,
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_OFFERS}
        component={Offers}
        options={{
          headerTitle: renderOffersHeader,
          tabBarLabel: 'Offers',
          tabBarIcon: renderOffersIcon,
          tabBarBadge: offers.length,
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_PROFILE}
        component={Profile}
        options={{
          headerTitle: renderProfileHeader,
          tabBarLabel: 'Profile',
          tabBarIcon: renderProfileIcon,
        }}
      />
    </Tab.Navigator>
  );
}
