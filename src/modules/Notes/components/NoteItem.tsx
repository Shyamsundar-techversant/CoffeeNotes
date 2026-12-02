import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { styles } from '../style';
import type { Note } from '../types';

type NoteAction = {
  id: string;
  label: string;
  onPress: () => void;
  isDanger?: boolean;
};

type NoteItemProps = {
  note: Note;
  onEdit: (note: Note) => void;
  onDelete: (id: string) => void;
};

export default function NoteItem({ note, onEdit, onDelete }: NoteItemProps) {
  const actions: NoteAction[] = [
    { id: 'edit', label: 'Edit', onPress: () => onEdit(note) },
    { id: 'delete', label: 'Delete', onPress: () => onDelete(note.id), isDanger: true },
  ];

  return (
    <View style={styles.noteCard}>
      <Text style={styles.noteText}>{note.text}</Text>

      <FlatList
        data={actions}
        horizontal
        scrollEnabled={false}
        keyExtractor={item => item.id}
        style={styles.noteActionsList}
        contentContainerStyle={styles.noteActions}
        renderItem={({ item }) => (
          <Pressable
            onPress={item.onPress}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={[styles.actionText, item.isDanger && styles.deleteText]}>
              {item.label}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
