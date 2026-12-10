import React from 'react';
import { Ionicons } from '@react-native-vector-icons/ionicons/static';
import { Pressable } from 'react-native';
import { DrawerActions, useNavigation } from '@react-navigation/native';
import styles from './style';
import Colors from '../../../theme/Colors';

export default function MenuButton() {
  const navigation = useNavigation();

  return (
    <Pressable
      accessibilityLabel="Open menu"
      accessibilityRole="button"
      onPress={() => navigation.dispatch(DrawerActions.toggleDrawer())}
      style={styles.button}
    >
      <Ionicons name="menu" color={Colors.text} size={24} />
    </Pressable>
  );
}
