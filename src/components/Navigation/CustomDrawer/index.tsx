import React from 'react';
import { Text, View } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import type { DrawerContentComponentProps } from '@react-navigation/drawer';
import styles from './style';

export default function CustomDrawer(props: DrawerContentComponentProps) {
  return (
    <DrawerContentScrollView {...props} contentContainerStyle={styles.content}>
      <View style={styles.profile}>
        <View style={styles.initialsCircle}>
          <Text style={styles.initials}>CN</Text>
        </View>
        <Text style={styles.name}>Coffee Notes</Text>
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}
