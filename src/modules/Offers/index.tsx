import React from 'react';
import { FlatList, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { offers } from '../../models/data/offers';
import styles from './style';

export default function Offers() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={offers}
        keyExtractor={offer => offer.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}
