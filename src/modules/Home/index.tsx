import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import StaticVariables from '../../preference/StaticVariables';
import type {
  MainTabParamList,
  RootStackParamList,
} from '../../services/Navigation/types';
import styles from './style';

type HomeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

export default function Home() {
  const navigation = useNavigation<HomeNavigationProp>();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.eyebrow}>CoffeeNotes</Text>
        <Text style={styles.title}>Coffee, made personal.</Text>
        <Text style={styles.subtitle}>
          Keep the drinks you love close, and capture the thoughts worth coming back to.
        </Text>

        <Pressable
          onPress={() => navigation.navigate(StaticVariables.PAGE_COFFEE_MENU)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Coffee menu</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate(StaticVariables.PAGE_NOTES)}
          style={({ pressed }) => [styles.button, styles.outlineButton, pressed && styles.pressed]}
        >
          <Text style={[styles.buttonText, styles.outlineButtonText]}>My notes</Text>
        </Pressable>

        <Pressable
          onPress={() => navigation.navigate(StaticVariables.PAGE_FOOD_MENU)}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Text style={styles.buttonText}>Food menu</Text>
        </Pressable>

        <Text style={styles.footer}>A quiet place for your next good idea.</Text>
      </View>
    </SafeAreaView>
  );
}
