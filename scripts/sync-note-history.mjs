import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

// The snapshot includes the original commits from FIT_STUDY_NOTE and mynote.
// Advance it from Git without needing either archive or shipping .git in Docker.
const file = new URL('../src/lib/note-history.json', import.meta.url);
const history = JSON.parse(readFileSync(file, 'utf8'));
const { commits, notes } = history;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

git('merge-base', '--is-ancestor', history.revision, 'HEAD');
const log = git(
  'log',
  '--first-parent',
  '--reverse',
  '--find-renames',
  '--name-status',
  '-z',
  '--format=@%H %aI',
  `${history.revision}..HEAD`,
  '--',
  'content/docs/*.md',
  'content/docs/*.mdx',
);

// Git separates paths with NULs, so spaces and non-ASCII names survive moves.
const fields = log.split('\0');
let index = 0;
const nextPath = () => fields[index++].slice('content/docs/'.length);
while (index < fields.length - 1) {
  const field = fields[index++].trim();
  if (field.startsWith('@')) {
    const [sha, at] = field.slice(1).split(' ');
    history.revision = sha;
    commits[sha] = { repository: 'homepage.fumadocs', at };
    continue;
  }

  const from = nextPath();
  const to = field.startsWith('R') ? nextPath() : from;
  const created = notes[from]?.created ?? history.revision;
  if (from !== to || field === 'D') delete notes[from];
  if (field !== 'D') notes[to] = { created, updated: history.revision };
}

if (log) {
  const used = new Set(Object.values(notes).flatMap(({ created, updated }) => [created, updated]));
  for (const sha of Object.keys(commits)) {
    if (!used.has(sha)) delete commits[sha];
  }
  writeFileSync(file, JSON.stringify(history, null, 2) + '\n');
}
console.log(`Tracked ${Object.keys(notes).length} notes through ${history.revision.slice(0, 7)}`);
