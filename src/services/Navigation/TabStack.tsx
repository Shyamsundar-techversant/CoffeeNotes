import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Image } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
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

const homeIcon = require('../../../assets/home.png');
const offersIcon = require('../../../assets/offers.png');
const profileIcon = require('../../../assets/profile.png');
const coffeeIcon = require('../../../assets/coffee.png');

const renderOffersHeader = () => <HeaderTitle image={offersIcon} title="Today's Offers" />;
const renderProfileHeader = () => <HeaderTitle image={profileIcon} title="My Account" />;
const renderHomeHeader = () => (
  <HeaderTitle image={coffeeIcon} iconSize={24} title="Coffee Corner" />
);
const renderMenuButton = () => <MenuButton />;
const renderTabIcon = (source: ImageSourcePropType) => ({
  color,
  size,
}: {
  color: string;
  size: number;
}) => (
  <Image
    resizeMode="contain"
    source={source}
    style={{ height: size + 6, tintColor: color, width: size + 6 }}
  />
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
          tabBarIcon: renderTabIcon(homeIcon),
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_OFFERS}
        component={Offers}
        options={{
          headerTitle: renderOffersHeader,
          tabBarLabel: 'Offers',
          tabBarIcon: renderTabIcon(offersIcon),
          tabBarBadge: offers.length,
        }}
      />
      <Tab.Screen
        name={StaticVariables.PAGE_PROFILE}
        component={Profile}
        options={{
          headerTitle: renderProfileHeader,
          tabBarLabel: 'Profile',
          tabBarIcon: renderTabIcon(profileIcon),
        }}
      />
    </Tab.Navigator>
  );
}
