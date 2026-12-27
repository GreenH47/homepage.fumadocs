import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

assert.notEqual(process.getuid(), 0, 'The server must run as a non-root user');

const origin = 'http://127.0.0.1:3000';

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

for (const path of ['/docs', '/api/search?query=Proxmox', '/sitemap.xml']) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, path);
  const body = await response.text();
  if (path === '/docs') assert.match(body, /Proxmox/);
  if (path.startsWith('/api/')) assert(JSON.parse(body).length > 0, 'Search returned no results');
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
      if (url.pathname === '/') await checkImageOptimisation(html);
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      assert.ok(canonical, `Missing canonical URL for ${url.pathname}`);
      assert.equal(new URL(canonical).href, url.href, url.pathname);
      assert.match(html, /<meta property="og:image" content="https:\/\//, url.pathname);
    }
  }
  console.log(path, response.status);
}
