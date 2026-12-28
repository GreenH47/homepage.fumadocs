import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

assert.notEqual(process.getuid(), 0, 'The server must run as a non-root user');

const origin = 'http://127.0.0.1:3000';

async function search(query, limit) {
  const url = new URL('/api/search', origin);
  url.searchParams.set('query', query);
  if (limit !== undefined) url.searchParams.set('limit', limit);
  const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, query);
  return response.json();
}

async function checkSearch() {
  const cases = [
    ['Proxmox backup', '/docs/homelab/proxmox/proxmox-backup-server-setup'],
    ['n8n', '/docs/homelab/self-hosted/n8n'],
    ['m365 setup', '/docs/M365/setup-m365-tenant'],
    ['MS365 security', '/docs/M365/m365-tenant-security'],
    ['AD domain controller', '/docs/homelab/windows-server/join-second-dc'],
    ['K8s', '/docs/certification/K8s/CKA_learning_note'],
    ['Docker build', '/docs/homelab/linux/faster-secure-arm64-docker-builds'],
    ['FIT5225 Docker', '/docs/Uni-course-notes/fit5225_note'],
  ];
  for (const [query, expected] of cases) {
    const hits = await search(query, 1);
    assert.equal(hits.length, 1, query);
    assert.equal(hits[0].type, 'page', query);
    assert.equal(hits[0].url, expected, query);
  }

  const results = await search('M365');
  const pages = results.filter((result) => result.type === 'page');
  assert.deepEqual(
    pages.slice(0, 2).map((page) => page.url).sort(),
    ['/docs/M365/m365-tenant-security', '/docs/M365/setup-m365-tenant'],
  );
  assert(results.some((result) => result.url.includes('#')), 'Missing search section links');
  let currentPage;
  for (const result of results) {
    if (result.type === 'page') currentPage = result.url;
    assert.equal(result.url.split('#')[0], currentPage, 'Search result under the wrong page');
  }
  assert.deepEqual(await search('   '), []);
  console.log('Search rankings and section links passed');
}

function checkPortfolio(html, paths) {
  const notes = new Set();
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (href.startsWith('#')) assert(html.includes(`id="${href.slice(1)}"`), href);
    if (href.startsWith('/docs/')) {
      assert(paths.includes(href), `Portfolio link missing from sitemap: ${href}`);
      notes.add(href);
    }
  }
  for (const path of [
    '/docs/homelab/proxmox/cloud-init',
    '/docs/M365/m365-tenant-security',
    '/docs/homelab/self-hosted/Bitwarden-Lite',
  ]) {
    assert(notes.has(path), `Missing featured note: ${path}`);
  }

  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert(footer, 'Missing homepage footer');
  const builtAt = footer.match(/<time\b[^>]*dateTime="([^"]+)"/i)?.[1];
  assert(Number.isFinite(Date.parse(builtAt)), 'Missing or invalid build date');
  const commit = process.env.EXPECTED_COMMIT;
  if (commit) {
    const url = `https://github.com/GreenH47/homepage.fumadocs/commit/${commit}`;
    assert(footer.includes(`href="${url}"`), 'Footer links to the wrong commit');
    assert(footer.includes(`>${commit.slice(0, 7)}</a>`), 'Incorrect short commit in footer');
  }
}

async function checkImageOptimisation(html) {
  // Exercise Sharp with an image the homepage actually serves.
  const src = html.match(/<img\b[^>]*\ssrc="(\/_next\/image\?[^"]+)"/)?.[1];
  assert.ok(src, 'Homepage has no optimised image');
  const url = new URL(src.replaceAll('&amp;', '&'), origin);
  url.searchParams.set('w', '64');
  const image = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  assert.equal(image.status, 200, 'Image optimisation failed');
  assert.match(image.headers.get('content-type'), /^image\//);
  assert((await image.arrayBuffer()).byteLength > 0);
  console.log('Image optimisation', image.status);
}

const deadline = Date.now() + 60_000;
while (true) {
  try {
    const response = await fetch(origin, { signal: AbortSignal.timeout(5_000) });
    await response.body?.cancel();
    if (response.ok) break;
  } catch {
    // Next.js may still be starting.
  }
  assert(Date.now() < deadline, 'Homepage did not become ready within 60 seconds');
  await delay(1_000);
}

await checkSearch();
for (const path of ['/docs', '/sitemap.xml']) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, path);
  const body = await response.text();
  if (path === '/docs') assert.match(body, /Proxmox/);
  if (path === '/sitemap.xml') {
    assert.match(body, /<urlset\b/);
    const urls = Array.from(body.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url));
    const paths = urls.map((url) => url.pathname);
    assert(urls.every((url) => url.origin === 'https://greenhuang.com'));
    assert.equal(new Set(paths).size, paths.length, 'Duplicate sitemap paths');
    assert(paths.includes('/') && paths.includes('/docs'));
    assert(paths.some((p) => p.startsWith('/docs/')));

    // A stale URL must fail even if it redirects to a working page.
    for (const url of urls) {
      const page = await fetch(origin + url.pathname, {
        redirect: 'manual',
        signal: AbortSignal.timeout(15_000),
      });
      assert.equal(page.status, 200, url.pathname);
      const html = await page.text();
      if (url.pathname === '/') {
        checkPortfolio(html, paths);
        await checkImageOptimisation(html);
      }
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      assert.ok(canonical, `Missing canonical URL for ${url.pathname}`);
      assert.equal(new URL(canonical).href, url.href, url.pathname);
      assert.match(html, /<meta property="og:image" content="https:\/\//, url.pathname);
    }
  }
  console.log(path, response.status);
}
