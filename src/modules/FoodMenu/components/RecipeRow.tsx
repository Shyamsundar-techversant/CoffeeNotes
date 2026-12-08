import React from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { RecipeSummary } from '../../../services/Api/types';
import styles from '../style';

type RecipeRowProps = {
  recipe: RecipeSummary;
  onPress: () => void;
};

export default function RecipeRow({ recipe, onPress }: RecipeRowProps) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      {recipe.image ? (
        <Image source={{ uri: recipe.image }} style={styles.rowImage} />
      ) : (
        <View style={styles.imagePlaceholder}>
          <Text style={styles.imagePlaceholderText}>No photo</Text>
        </View>
      )}

      <View style={styles.rowContent}>
        <Text style={styles.rowName}>{recipe.name}</Text>
        <Text style={styles.rowCuisine}>{recipe.cuisine}</Text>
        {recipe.rating !== undefined && (
          <Text style={styles.rowRating}>Rating {recipe.rating.toFixed(1)}</Text>
        )}
      </View>
    </Pressable>
  );
}
