export type Note = {
  id: string;
  text: string;
};

export type DeletedNote = {
  note: Note;
  index: number;
};
