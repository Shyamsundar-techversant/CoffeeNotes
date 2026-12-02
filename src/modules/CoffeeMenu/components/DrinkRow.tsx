import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { Drink } from '../../../models/data/drinks';
import styles from '../style';

type DrinkRowProps = {
  drink: Drink;
  onPress: () => void;
};

export default function DrinkRow({ drink, onPress }: DrinkRowProps) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Image source={{ uri: drink.imageUrl }} style={styles.rowImage} />
      <View style={styles.rowContent}>
        <Text style={styles.rowName}>{drink.name}</Text>
        <Text style={styles.rowHint}>Tap to view details</Text>
      </View>
      <Text style={styles.price}>${drink.price.toFixed(2)}</Text>
    </Pressable>
  );
}
