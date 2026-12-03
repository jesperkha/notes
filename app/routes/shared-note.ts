export function toPublicNote(note: { title: string; content: string }) {
  return { title: note.title, content: note.content };
}
