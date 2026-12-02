import React, { useEffect, useRef } from 'react';
import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { styles } from '../style';
import { theme } from '../theme';

type NoteFormProps = {
  visible: boolean;
  value: string;
  isEditing: boolean;
  error: string;
  onChangeText: (text: string) => void;
  onSave: () => void;
  onCancel: () => void;
};

export default function NoteForm({
  visible,
  value,
  isEditing,
  error,
  onChangeText,
  onSave,
  onCancel,
}: NoteFormProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (visible && !isEditing && value === '') {
      inputRef.current?.focus();
    }
  }, [visible, isEditing, value]);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onCancel}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <Text style={styles.modalTitle}>{isEditing ? 'Edit note' : 'New note'}</Text>

          <TextInput
            ref={inputRef}
            style={[styles.input, error !== '' && styles.inputError]}
            placeholder="Write a note..."
            placeholderTextColor={theme.colors.textMuted}
            value={value}
            onChangeText={onChangeText}
            multiline
            autoFocus
          />

          {error !== '' && <Text style={styles.errorText}>{error}</Text>}

          <View style={styles.formButtons}>
            <Pressable
              style={({ pressed }) => [
                styles.button,
                styles.buttonOutline,
                pressed && styles.pressed,
              ]}
              onPress={onCancel}
            >
              <Text style={[styles.buttonText, styles.buttonOutlineText]}>Cancel</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              onPress={onSave}
            >
              <Text style={styles.buttonText}>{isEditing ? 'Update' : 'Save'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
