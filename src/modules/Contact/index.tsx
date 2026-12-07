import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from './style';

export default function Contact() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Contact Coffee Notes</Text>
        <Text style={styles.label}>Address</Text>
        <Text style={styles.text}>24 Roast Street, Beanville</Text>
        <Text style={styles.label}>Phone</Text>
        <Text style={styles.text}>+1 (555) 014-2026</Text>
        <Text style={styles.label}>Email</Text>
        <Text style={styles.text}>hello@coffeenotes.app</Text>
      </View>
    </SafeAreaView>
  );
}
