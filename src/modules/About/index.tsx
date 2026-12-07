import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import styles from './style';

export default function About() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Coffee Notes</Text>
        <Text style={styles.text}>
          A small coffee corner for thoughtful drinks and the ideas they inspire.
        </Text>
        <Text style={styles.text}>
          We source comforting classics and seasonal favorites for every kind of day.
        </Text>
        <Text style={styles.heading}>Opening hours</Text>
        <Text style={styles.text}>Monday - Friday: 7:00 AM - 6:00 PM</Text>
        <Text style={styles.text}>Saturday - Sunday: 8:00 AM - 5:00 PM</Text>
      </View>
    </SafeAreaView>
  );
}
