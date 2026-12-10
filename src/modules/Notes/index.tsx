import React, { useState } from 'react';
import { FlashList } from '@shopify/flash-list';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NoteForm from './components/NoteForm';
import NoteItem from './components/NoteItem';
import SearchBar from './components/SearchBar';
import useNotes from './hooks/useNotes';
import { styles } from './style';
import type { Note } from './types';

export default function Notes() {
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [error, setError] = useState('');
  const {
    notes,
    totalNotes,
    searchText,
    setSearchText,
    addNote,
    updateNote,
    deleteNote,
    lastDeleted,
    undoDelete,
  } = useNotes();

  const handleOpenAdd = () => {
    setText('');
    setEditingId(null);
    setModalVisible(true);
  };

  const handleClose = () => {
    setModalVisible(false);
    setText('');
    setEditingId(null);
    setError('');
  };

  const handleChangeText = (value: string) => {
    setText(value);
    if (error !== '') setError('');
  };

  const handleSave = () => {
    if (editingId) {
      if (!updateNote(editingId, text)) {
        setError('Note cannot be empty. Please write something.');
        return;
      }

      handleClose();
      return;
    }

    if (!addNote(text)) {
      setError('Note cannot be empty. Please write something.');
      return;
    }

    setText('');
    setError('');
  };

  const handleEdit = (note: Note) => {
    setText(note.text);
    setEditingId(note.id);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlashList
        data={notes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>My Notes</Text>

            {lastDeleted && (
              <View testID="undoBanner" style={styles.undoBanner}>
                <Text style={styles.undoText}>Note deleted</Text>
                <Pressable
                  onPress={undoDelete}
                  style={({ pressed }) => [styles.undoButton, pressed && styles.pressed]}
                >
                  <Text style={styles.undoButtonText}>Undo</Text>
                </Pressable>
              </View>
            )}

            <SearchBar value={searchText} onChangeText={setSearchText} />

            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}
              onPress={handleOpenAdd}
            >
              <Text style={styles.addButtonText}>+ New note</Text>
            </Pressable>
          </>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {totalNotes === 0 ? 'No notes yet. Tap "New note" to add one.' : 'No matching notes.'}
          </Text>
        }
        renderItem={({ item }) => (
          <NoteItem note={item} onEdit={handleEdit} onDelete={deleteNote} />
        )}
      />

      <NoteForm
        visible={modalVisible}
        value={text}
        isEditing={editingId !== null}
        error={error}
        onChangeText={handleChangeText}
        onSave={handleSave}
        onCancel={handleClose}
      />
    </SafeAreaView>
  );
}
