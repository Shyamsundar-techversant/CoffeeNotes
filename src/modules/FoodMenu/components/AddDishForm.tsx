import React from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { theme } from '../../../theme/theme';
import styles from '../style';

type AddDishFormProps = {
  name: string;
  cuisine: string;
  error: string;
  onChangeName: (value: string) => void;
  onChangeCuisine: (value: string) => void;
  onSubmit: () => void;
};

export default function AddDishForm({
  name,
  cuisine,
  error,
  onChangeName,
  onChangeCuisine,
  onSubmit,
}: AddDishFormProps) {
  return (
    <View style={styles.formCard}>
      <Text style={styles.formTitle}>Add a dish</Text>
      <TextInput
        value={name}
        onChangeText={onChangeName}
        placeholder="Dish name"
        placeholderTextColor={theme.colors.textMuted}
        style={[styles.input, error !== '' && styles.inputError]}
      />
      <TextInput
        value={cuisine}
        onChangeText={onChangeCuisine}
        placeholder="Cuisine"
        placeholderTextColor={theme.colors.textMuted}
        style={styles.input}
      />
      {error !== '' && <Text style={styles.errorText}>{error}</Text>}
      <Pressable
        onPress={onSubmit}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
      >
        <Text style={styles.addButtonText}>Add dish</Text>
      </Pressable>
    </View>
  );
}
