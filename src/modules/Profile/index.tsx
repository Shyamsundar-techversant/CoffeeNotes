import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from './style';

export default function Profile() {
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
      </View>
    </SafeAreaView>
  );
}
