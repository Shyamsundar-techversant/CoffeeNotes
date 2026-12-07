import React from 'react';
import { Pressable, Text } from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import styles from './style';

export default function MenuButton() {
  const navigation = useNavigation();

  return (
    <Pressable
      accessibilityLabel="Open menu"
      accessibilityRole="button"
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
      style={styles.button}
    >
      <Text style={styles.icon}>☰</Text>
    </Pressable>
  );
}
