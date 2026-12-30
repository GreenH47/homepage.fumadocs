import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const releaseTag = /^v\d+\.\d+(?:\.\d+)?(?:-[a-zA-Z0-9.-]+)?$/;

export function getSiteVersion(commit = 'HEAD') {
  // Docker receives the version from the checkout that built the image.
  const supplied = process.env.BUILD_VERSION;
  if (supplied && releaseTag.test(supplied)) return supplied;

  // Only use a tag on this commit. Older releases can be several versions behind.
  const { stdout } = spawnSync(
    'git',
    ['tag', '--list', 'v*', '--points-at', commit, '--sort=-version:refname'],
    { encoding: 'utf8', windowsHide: true },
  );
  const tag = stdout?.split(/\r?\n/).find((name) => releaseTag.test(name));
  if (tag) return tag;

  const changelog = readFileSync('content/docs/about/about_changelog.md', 'utf8');
  const version = changelog.match(/^## (v\S+)/m)?.[1];
  return version && releaseTag.test(version) ? version : '';
}

if (import.meta.main) console.log(getSiteVersion());
