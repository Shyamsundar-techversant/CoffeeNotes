import { useEffect, useState } from 'react';
import storage from '../../../handler/Storage';
import StaticVariables from '../../../preference/StaticVariables';
import type { DeletedNote, Note } from '../types';

type UseNotesResult = {
  notes: Note[];
  totalNotes: number;
  searchText: string;
  setSearchText: (value: string) => void;
  addNote: (text: string) => boolean;
  updateNote: (id: string, text: string) => boolean;
  deleteNote: (id: string) => void;
  lastDeleted: DeletedNote | null;
  undoDelete: () => void;
};

export default function useNotes(): UseNotesResult {
  const [notes, setNotes] = useState<Note[]>(() => {
    const savedNotes = storage.getString(StaticVariables.KEY_NOTES);
    if (!savedNotes) return [];

    try {
      const parsedNotes: unknown = JSON.parse(savedNotes);
      return Array.isArray(parsedNotes) ? (parsedNotes as Note[]) : [];
    } catch {
      return [];
    }
  });
  const [searchText, setSearchText] = useState('');
  const [lastDeleted, setLastDeleted] = useState<DeletedNote | null>(null);

  const filteredNotes = notes.filter(note =>
    note.text.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

  useEffect(() => {
    storage.set(StaticVariables.KEY_NOTES, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (!lastDeleted) return;

    const timeoutId = setTimeout(() => setLastDeleted(null), 4000);
    return () => clearTimeout(timeoutId);
  }, [lastDeleted]);

  const addNote = (text: string) => {
    const trimmed = text.trim();
    if (trimmed === '') return false;

    const newNote: Note = { id: Date.now().toString(), text: trimmed };
    setNotes(previousNotes => [newNote, ...previousNotes]);
    return true;
  };

  const updateNote = (id: string, text: string) => {
    const trimmed = text.trim();
    if (trimmed === '') return false;

    setNotes(previousNotes =>
      previousNotes.map(note =>
        note.id === id ? { ...note, text: trimmed } : note,
      ),
    );
    return true;
  };

  const deleteNote = (id: string) => {
    const deletedIndex = notes.findIndex(note => note.id === id);
    if (deletedIndex === -1) return;

    setLastDeleted({ note: notes[deletedIndex], index: deletedIndex });
    setNotes(previousNotes => previousNotes.filter(note => note.id !== id));
  };

  const undoDelete = () => {
    if (!lastDeleted) return;

    setNotes(previousNotes => {
      if (previousNotes.some(note => note.id === lastDeleted.note.id)) {
        return previousNotes;
      }

      const index = Math.min(lastDeleted.index, previousNotes.length);
      return [
        ...previousNotes.slice(0, index),
        lastDeleted.note,
        ...previousNotes.slice(index),
      ];
    });
    setLastDeleted(null);
  };

  return {
    notes: filteredNotes,
    totalNotes: notes.length,
    searchText,
    setSearchText,
    addNote,
    updateNote,
    deleteNote,
    lastDeleted,
    undoDelete,
  };
}
