import React, { useEffect, useLayoutEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import StaticVariables from '../../preference/StaticVariables';
import { getApiErrorStatus, getRecipe } from '../../services/Api';
import type { Recipe } from '../../services/Api/types';
import type { RootStackParamList } from '../../services/Navigation/types';
import styles from './style';

export default function RecipeDetail() {
  const route = useRoute<
    RouteProp<RootStackParamList, typeof StaticVariables.PAGE_RECIPE_DETAIL>
  >();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRecipe = async () => {
      if (route.params?.recipeId === undefined) {
        setError('We could not load this dish. Please try again.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');

      try {
        const response = await getRecipe(route.params.recipeId);
        setRecipe(response);
      } catch (requestError) {
        console.log(requestError);
        setError(
          getApiErrorStatus(requestError) === 404
            ? "This dish isn't on the server."
            : 'We could not load this dish. Please try again.',
        );
      } finally {
        setLoading(false);
      }
    };

    loadRecipe();
  }, [route.params?.recipeId]);

  useLayoutEffect(() => {
    if (recipe) navigation.setOptions({ title: recipe.name });
  }, [navigation, recipe]);

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator color={styles.loading.color} testID="recipeDetailLoading" />
      </SafeAreaView>
    );
  }

  if (error !== '') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={styles.errorText}>{error}</Text>
      </SafeAreaView>
    );
  }

  if (!recipe) return null;

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        {recipe.image ? (
          <Image source={{ uri: recipe.image }} style={styles.image} />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>No photo</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.name}>{recipe.name}</Text>
          <Text style={styles.cuisine}>{recipe.cuisine}</Text>

          <View style={styles.facts}>
            <Text style={styles.fact}>Difficulty: {recipe.difficulty}</Text>
            <Text style={styles.fact}>Servings: {recipe.servings}</Text>
            <Text style={styles.fact}>Prep: {recipe.prepTimeMinutes} min</Text>
            <Text style={styles.fact}>Cook: {recipe.cookTimeMinutes} min</Text>
          </View>

          <Text style={styles.label}>Ingredients</Text>
          {recipe.ingredients.map(ingredient => (
            <Text key={ingredient} style={styles.listItem}>
              • {ingredient}
            </Text>
          ))}

          <Text style={styles.label}>Instructions</Text>
          {recipe.instructions.map((instruction, index) => (
            <Text key={`${index}-${instruction}`} style={styles.listItem}>
              {index + 1}. {instruction}
            </Text>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
