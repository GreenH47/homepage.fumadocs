import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempDisposableSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

test('revision links follow commits and renames while preserving imported dates', () => {
  using repo = mkdtempDisposableSync(join(tmpdir(), 'homepage-history-'));
  const cwd = repo.path;
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const write = (path, data) => writeFileSync(join(cwd, path), data);
  const commit = (message) => {
    git('add', '-A');
    git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', 'commit', '-qm', message);
    return git('rev-parse', 'HEAD');
  };
  const sync = () => {
    execFileSync(process.execPath, [join(import.meta.dirname, 'sync-note-history.mjs')], { cwd });
    return JSON.parse(readFileSync(join(cwd, 'src/lib/note-history.generated.json'), 'utf8'));
  };

  git('init', '-q');
  mkdirSync(join(cwd, 'src/lib'), { recursive: true });
  mkdirSync(join(cwd, 'content/docs'), { recursive: true });
  const imported = 'a'.repeat(40);
  write('src/lib/note-history.json', JSON.stringify({
    commits: { [imported]: { repository: 'mynote', at: '2021-01-01T00:00:00Z' } },
    notes: { 'old.md': { created: imported, updated: imported } },
  }));
  write('content/docs/old.md', 'Imported');
  write('content/docs/new note.mdx', 'First draft');
  write('content/docs/remove.md', 'Remove this');
  const first = commit('Add notes');
  git('mv', 'content/docs/old.md', 'content/docs/renamed.md');
  git('rm', 'content/docs/remove.md');
  write('content/docs/new note.mdx', 'Edited');
  const last = commit('Rename, edit and delete');
  write('README.md', 'Unrelated change');
  commit('Edit README');
  write('content/docs/draft.md', 'No commit yet');

  const result = sync();
  assert.deepEqual(result.notes, {
    'new note.mdx': { created: first, updated: last },
    'renamed.md': { created: imported, updated: last },
  });
  assert.equal(result.commits[imported].repository, 'mynote');
  assert.equal(result.commits[last].at, git('show', '-s', '--format=%aI', last));
  assert.deepEqual(sync(), result);
});
