import history from './note-history.json';

type Revision = { at: string; repository: string };
const commits: Record<string, Revision> = history.commits;
const notes: Record<string, { created: string; updated: string }> = history.notes;

export function getNoteDates(path: string) {
  const note = notes[path];
  if (!note) return; // A new local draft has no Git history yet.
  return {
    created: { sha: note.created, ...commits[note.created] },
    updated: { sha: note.updated, ...commits[note.updated] },
  };
}
