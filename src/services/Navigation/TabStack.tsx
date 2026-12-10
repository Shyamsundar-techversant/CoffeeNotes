import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import type { IoniconsIconName } from '@react-native-vector-icons/ionicons/static';
import StaticVariables from '../../preference/StaticVariables';
import HeaderTitle from '../../components/Navigation/HeaderTitle';
import Home from '../../modules/Home';
import Offers from '../../modules/Offers';
import Profile from '../../modules/Profile';
import { offers } from '../../models/data/offers';
import Colors from '../../theme/Colors';
import MenuButton from '../../components/Navigation/MenuButton';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const offersIcon = require('../../../assets/offers.png');
const profileIcon = require('../../../assets/profile.png');
const coffeeIcon = require('../../../assets/coffee.png');

const renderOffersHeader = () => <HeaderTitle image={offersIcon} title="Today's Offers" />;
const renderProfileHeader = () => <HeaderTitle image={profileIcon} title="My Account" />;
const renderHomeHeader = () => (
  <HeaderTitle image={coffeeIcon} iconSize={24} title="Coffee Corner" />
);
const renderMenuButton = () => <MenuButton />;
const renderTabIcon = (filledName: IoniconsIconName, outlineName: IoniconsIconName) => ({
  color,
  size,
  focused,
}: {
  color: string;
  size: number;
  focused: boolean;
}) => (
  <Ionicons name={focused ? filledName : outlineName} color={color} size={size} />
);

export default function TabStack() {
  return (
    <Tab.Navigator
      initialRouteName={StaticVariables.PAGE_HOME}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerLeft: renderMenuButton,
        tabBarStyle: { backgroundColor: Colors.tabBar, borderTopColor: Colors.border },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarBadgeStyle: { backgroundColor: Colors.primary, color: Colors.onPrimary },
      }}
    >
      <Tab.Screen
        name={StaticVariables.PAGE_HOME}
        component={Home}
        options={{
          headerTitle: renderHomeHeader,
          tabBarLabel: 'Home',
          tabBarIcon: renderTabIcon('home', 'home-outline'),
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_OFFERS}
        component={Offers}
        options={{
          headerTitle: renderOffersHeader,
          tabBarLabel: 'Offers',
          tabBarIcon: renderTabIcon('pricetag', 'pricetag-outline'),
          tabBarBadge: offers.length,
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_PROFILE}
        component={Profile}
        options={{
          headerTitle: renderProfileHeader,
          tabBarLabel: 'Profile',
          tabBarIcon: renderTabIcon('person', 'person-outline'),
        }}
      />
    </Tab.Navigator>
  );
}
