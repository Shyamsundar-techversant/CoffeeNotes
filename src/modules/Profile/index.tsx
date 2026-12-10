import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../services/Context/AuthContext';
import styles from './style';

export default function Profile() {
  const { signOut } = useAuth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.initialsCircle}>
          <Text style={styles.initials}>CN</Text>
        </View>
        <Text style={styles.name}>Coffee Notes</Text>
        <Text style={styles.email}>hello@coffeenotes.app</Text>
        <Text style={styles.detail}>Favourite drink: Latte</Text>
        <Text style={styles.detail}>Member since: 2026</Text>
        <Pressable
          onPress={signOut}
          style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}
        >
          <Text style={styles.logoutButtonText}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
