import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const snapshot = 'src/lib/note-history.json';
const output = 'src/lib/note-history.generated.json';
const prefix = 'content/docs/';

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', windowsHide: true });
}

export function readHistory(saved) {
  // Replay changes in order so renaming a note carries its original creation
  // date forward. NUL separators keep spaces and non-ASCII filenames intact.
  const log = git(
    'log', '--reverse', '--topo-order', '--find-renames', '--name-status', '-z',
    '--format=%x00%H%x00%aI', '--', prefix,
  );
  const commits = { ...saved.commits };
  const notes = new Map();
  for (const entry of log.slice(1).split('\0\0')) {
    const [sha, at, ...fields] = entry.split('\0');
    if (!sha) continue;
    commits[sha] = { repository: 'homepage.fumadocs', at };
    for (let i = 0; i < fields.length && fields[i];) {
      const status = fields[i++].trim()[0];
      const from = fields[i++].slice(prefix.length);
      const path = status === 'R' ? fields[i++].slice(prefix.length) : from;
      const previous = notes.get(from);
      if (status === 'D' || status === 'R') notes.delete(from);
      if (status === 'D' || !/\.mdx?$/.test(path)) continue;
      const created = saved.notes[path]?.created ?? previous?.created ?? sha;
      notes.set(path, { created, updated: sha });
    }
  }
  return { commits, notes: Object.fromEntries(notes) };
}

function sync() {
  const checkout = existsSync('.git');
  const saved = JSON.parse(readFileSync(snapshot, 'utf8'));
  let history = saved;
  if (checkout && git('rev-parse', '--is-shallow-repository').trim() === 'false') {
    history = readHistory(saved);
  } else if (!checkout && existsSync(output)) {
    // CI prepares this file before sending the Docker context without .git.
    history = JSON.parse(readFileSync(output, 'utf8'));
  } else {
    console.warn('Full Git history unavailable. Using the saved note dates.');
  }

  // A working tree may contain uncommitted deletions and new, undated notes.
  for (const path of Object.keys(history.notes)) {
    if (!existsSync(prefix + path)) delete history.notes[path];
  }
  const used = new Set(Object.values(history.notes).flatMap(({ created, updated }) => [created, updated]));
  for (const key of Object.keys(history.commits)) {
    if (!used.has(key)) delete history.commits[key];
  }
  const json = JSON.stringify(history, null, 2) + '\n';
  if (!existsSync(output) || readFileSync(output, 'utf8') !== json) writeFileSync(output, json);
  console.log('Resolved revisions for %d notes.', Object.keys(history.notes).length);
}

if (import.meta.main) sync();
