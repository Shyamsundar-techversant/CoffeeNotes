import React, { useLayoutEffect } from 'react';
import { FlatList, Image, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import StaticVariables from '../../preference/StaticVariables';
import { drinks } from '../../models/data/drinks';
import type { RootStackParamList } from '../../services/Navigation/types';
import styles from './style';

export default function DrinkDetail() {
  const route = useRoute<
    RouteProp<RootStackParamList, typeof StaticVariables.PAGE_DRINK_DETAIL>
  >();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const drink = drinks.find(item => item.id === route.params?.drinkId);

  useLayoutEffect(() => {
    navigation.setOptions({ title: drink?.name ?? 'Drink detail' });
  }, [drink?.name, navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={drink ? [drink] : []}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.content}
        renderItem={({ item }) => (
          <>
            <Image source={{ uri: item.imageUrl }} style={styles.image} />
            <View style={styles.card}>
              <Text style={styles.label}>Your selection</Text>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>${item.price.toFixed(2)}</Text>
              <Text style={styles.label}>Description</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </>
        )}
        ListEmptyComponent={
          <Text style={styles.unavailable}>This drink is not available.</Text>
        }
      />
    </SafeAreaView>
  );
}
