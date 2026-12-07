import React from 'react';
import { FlatList, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import StaticVariables from '../../preference/StaticVariables';
import { drinks } from '../../models/data/drinks';
import type { RootStackParamList } from '../../services/Navigation/types';
import DrinkRow from './components/DrinkRow';
import styles from './style';

export default function CoffeeMenu() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={drinks}
        keyExtractor={drink => drink.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Coffee menu</Text>
            <Text style={styles.subtitle}>Find a favorite, or try something new.</Text>
          </>
        }
        renderItem={({ item }) => (
          <DrinkRow
            drink={item}
            onPress={() =>
              navigation.navigate(StaticVariables.PAGE_DRINK_DETAIL, { drinkId: item.id })
            }
          />
        )}
      />
    </SafeAreaView>
  );
}
