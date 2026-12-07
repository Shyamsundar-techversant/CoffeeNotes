import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Image } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import StaticVariables from '../../preference/StaticVariables';
import About from '../../modules/About';
import Contact from '../../modules/Contact';
import HeaderTitle from '../../components/Navigation/HeaderTitle';
import MenuButton from '../../components/Navigation/MenuButton';
import CustomDrawer from '../../components/Navigation/CustomDrawer';
import TabStack from './TabStack';
import Colors from '../../theme/Colors';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import type { DrawerParamList } from './types';

const Drawer = createDrawerNavigator<DrawerParamList>();

const homeIcon = require('../../../assets/home.png');
const aboutIcon = require('../../../assets/about.png');
const contactIcon = require('../../../assets/contact.png');

const renderDrawerIcon = (source: ImageSourcePropType) => ({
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
const renderAboutHeader = () => (
  <HeaderTitle image={aboutIcon} iconSize={24} title="About Us" />
);
const renderContactHeader = () => (
  <HeaderTitle image={contactIcon} iconSize={24} title="Contact Us" />
);
const renderMenuButton = () => <MenuButton />;
const renderCustomDrawer = (props: DrawerContentComponentProps) => <CustomDrawer {...props} />;

export default function DrawerStack() {
  return (
    <Drawer.Navigator
      initialRouteName={StaticVariables.PAGE_MAIN_TABS}
      drawerContent={renderCustomDrawer}
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '700' },
        headerLeft: renderMenuButton,
        drawerStyle: { backgroundColor: Colors.surface },
        drawerActiveBackgroundColor: Colors.background,
        drawerActiveTintColor: Colors.primary,
        drawerInactiveTintColor: Colors.textMuted,
        drawerLabelStyle: { fontWeight: '700' },
        overlayColor: Colors.overlay,
      }}
    >
      <Drawer.Screen
        name={StaticVariables.PAGE_MAIN_TABS}
        component={TabStack}
        options={{
          headerShown: false,
          drawerLabel: 'Home',
          drawerIcon: renderDrawerIcon(homeIcon),
        }}
      />
      <Drawer.Screen
        name={StaticVariables.PAGE_ABOUT}
        component={About}
        options={{
          headerTitle: renderAboutHeader,
          drawerLabel: 'About Us',
          drawerIcon: renderDrawerIcon(aboutIcon),
        }}
      />
      <Drawer.Screen
        name={StaticVariables.PAGE_CONTACT}
        component={Contact}
        options={{
          headerTitle: renderContactHeader,
          drawerLabel: 'Contact Us',
          drawerIcon: renderDrawerIcon(contactIcon),
        }}
      />
    </Drawer.Navigator>
  );
}
