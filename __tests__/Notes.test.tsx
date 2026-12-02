import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import useNotes from '../src/modules/Notes/hooks/useNotes';

let current: ReturnType<typeof useNotes>;

function NotesHarness() {
  current = useNotes();
  return null;
}

test('supports add, update, search, delete, and undo', () => {
  ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<NotesHarness />);
  });

  ReactTestRenderer.act(() => {
    expect(current.addNote('  Try a cortado  ')).toBe(true);
  });
  const noteId = current.notes[0].id;
  expect(current.notes[0].text).toBe('Try a cortado');

  ReactTestRenderer.act(() => {
    expect(current.updateNote(noteId, 'Try an iced cortado')).toBe(true);
  });
  expect(current.notes[0].text).toBe('Try an iced cortado');

  ReactTestRenderer.act(() => {
    current.setSearchText('iced');
  });
  expect(current.notes).toHaveLength(1);

  ReactTestRenderer.act(() => {
    current.deleteNote(noteId);
  });
  expect(current.notes).toHaveLength(0);

  ReactTestRenderer.act(() => {
    current.undoDelete();
  });
  expect(current.notes).toHaveLength(1);

  ReactTestRenderer.act(() => {
    current.setSearchText('');
  });
  expect(current.notes[0].text).toBe('Try an iced cortado');
});
