import history from './note-history.generated.json';

type Revision = { at: string; repository: string };
const commits: Record<string, Revision> = history.commits;
const notes: Record<string, { created: string; updated: string }> = history.notes;

export function getNoteDates(path: string) {
  const note = notes[path];
  if (!note) return; // A new local note may have no commits yet.
  return {
    created: { sha: note.created, ...commits[note.created] },
    updated: { sha: note.updated, ...commits[note.updated] },
  };
}
