import React, { useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import StaticVariables from '../../preference/StaticVariables';
import type { RootStackParamList } from '../../services/Navigation/types';
import AddDishForm from './components/AddDishForm';
import RecipeRow from './components/RecipeRow';
import useRecipes from './hooks/useRecipes';
import styles from './style';

export default function FoodMenu() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [name, setName] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [formError, setFormError] = useState('');
  const {
    recipes,
    loading,
    refreshing,
    loadingMore,
    error,
    loadMoreError,
    reload,
    refresh,
    loadMore,
    addDish,
  } = useRecipes();

  const handleSubmit = async () => {
    if (name.trim() === '') {
      setFormError('Dish name cannot be empty.');
      return;
    }

    const added = await addDish(name, cuisine);
    if (added) {
      setName('');
      setCuisine('');
      setFormError('');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlashList
        data={recipes}
        keyExtractor={recipe => recipe.id.toString()}
        contentContainerStyle={styles.list}
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        refreshing={refreshing}
        onRefresh={refresh}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Food menu</Text>
            <Text style={styles.subtitle}>Discover something delicious.</Text>
            <AddDishForm
              name={name}
              cuisine={cuisine}
              error={formError}
              onChangeName={value => {
                setName(value);
                if (formError !== '') setFormError('');
              }}
              onChangeCuisine={setCuisine}
              onSubmit={handleSubmit}
            />
            {recipes.length > 0 && error !== '' && (
              <Text style={styles.errorText}>{error}</Text>
            )}
          </>
        }
        renderItem={({ item }) => (
          <RecipeRow
            recipe={item}
            onPress={() =>
              navigation.navigate(StaticVariables.PAGE_RECIPE_DETAIL, {
                recipeId: item.id,
              })
            }
          />
        )}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator color={styles.loading.color} testID="foodMenuLoading" />
          ) : error !== '' ? (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>{error}</Text>
              <Pressable
                onPress={reload}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
              >
                <Text style={styles.retryButtonText}>Try again</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.stateText}>No dishes yet</Text>
          )
        }
        ListFooterComponent={
          loadingMore ? (
            <View style={styles.loadingFooter}>
              <ActivityIndicator
                color={styles.loading.color}
                size="small"
                testID="foodMenuLoadingMore"
              />
            </View>
          ) : loadMoreError !== '' ? (
            <View style={styles.stateContainer}>
              <Text style={styles.stateText}>{loadMoreError}</Text>
              <Pressable
                onPress={loadMore}
                style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}
              >
                <Text style={styles.retryButtonText}>Retry</Text>
              </Pressable>
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
}
