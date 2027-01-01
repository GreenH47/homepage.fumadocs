import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

assert.notEqual(process.getuid(), 0, 'The server must run as a non-root user');

const origin = 'http://127.0.0.1:3000';

function isLocalNote(path) {
  return /^\/docs\/(?:worknotes|test)(?:\/|$)/.test(path);
}

async function search(query, limit, tag) {
  const url = new URL('/api/search', origin);
  url.searchParams.set('query', query);
  if (limit !== undefined) url.searchParams.set('limit', limit);
  if (tag) url.searchParams.set('tag', tag);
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
    ['tenant security', '/docs/M365/m365-tenant-security'],
    ['M365 migration', '/docs/M365/microsoft-365-mailbox-migration'],
    ['Office 365 migration', '/docs/M365/microsoft-365-mailbox-migration'],
    ['Outlook rules', '/docs/M365/exchange-mail-delivery-and-replies'],
    ['email not received', '/docs/M365/exchange-mail-delivery-and-replies'],
    ['mail not arriving', '/docs/M365/exchange-mail-delivery-and-replies'],
    ['Outlook not receiving emails', '/docs/M365/exchange-mail-delivery-and-replies'],
    ["I haven't received my email", '/docs/M365/exchange-mail-delivery-and-replies'],
    ['Outlook email delivery', '/docs/M365/exchange-mail-delivery-and-replies'],
    ['OOF', '/docs/M365/exchange-mail-delivery-and-replies'],
    ['mailbox archive', '/docs/M365/m365-user-handover-and-mailbox-storage'],
    ['NAS migration', '/docs/homelab/windows-server/windows-file-server-migration'],
    ['WiFi outage', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['networking', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['POS', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['POS printer offline', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['point of sale', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['no internet', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['no network connection', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['how do I fix my internet?', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['Wi-Fi connected but no internet', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['Why isn’t my WiFi working?', '/docs/homelab/networking/office-network-outages-and-wifi'],
    ['CCNA networking', '/docs/certification/cisco/CCNA/CCNA'],
    ['Proxmox WiFi', '/docs/homelab/proxmox/setup-proxmox-wifi'],
    ['VoIP', '/docs/homelab/networking/teams-and-voip-troubleshooting'],
    ['WordPress upload', '/docs/homelab/self-hosted/wordpress-upload-temp-storage'],
    ['printer skips labels', '/docs/homelab/hardware/label-printer-skips-labels'],
    ['RAM test', '/docs/homelab/hardware/workstation-memory-restarts'],
    ['PC repair', '/docs/homelab/hardware/workstation-memory-restarts'],
    ['computer keeps restarting', '/docs/homelab/hardware/workstation-memory-restarts'],
    ['my computer restarts by itself', '/docs/homelab/hardware/workstation-memory-restarts'],
    ['Why does my laptop randomly reboot?', '/docs/homelab/hardware/workstation-memory-restarts'],
    ['RMM', '/docs/homelab/linux/install-and-setup-GLPI'],
    ['Splashtop', '/docs/homelab/linux/install-and-setup-GLPI'],
    ['Windows 11', '/docs/homelab/windows-server/windows_lab'],
    ['Windows Server', '/docs/homelab/windows-server/windows_lab'],
    ['win11', '/docs/homelab/windows-server/windows_lab'],
    ['win11 domain', '/docs/homelab/windows-server/windows_lab'],
    ['cloud-init', '/docs/homelab/proxmox/cloud-init'],
    ['Automating Ubuntu VM setup', '/docs/homelab/proxmox/cloud-init'],
    ['PVE cloudinit', '/docs/homelab/proxmox/cloud-init'],
    ['Ubuntu VM template', '/docs/homelab/proxmox/cloud-init'],
    ['ubuntu template', '/docs/homelab/proxmox/cloud-init'],
    ['EXO PowerShell', '/docs/M365/m365-tenant-security'],
    ['how to set up M365', '/docs/M365/setup-m365-tenant'],
    ['external forwarding', '/docs/M365/m365-tenant-security'],
    ['Bitwarden backups', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['Bit warden restore', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['password manager', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['printer skipping labels', '/docs/homelab/hardware/label-printer-skips-labels'],
    ['resume', 'https://s3.greenhuang.com/GreenHuang-IT-Support.pdf'],
    ['IT support', '/#employment'],
    ['projects', '/#projects'],
    ['testimonials', '/#recommendations'],
    ['contact', '/#contact'],
    ['AD domain controller', '/docs/homelab/windows-server/join-second-dc'],
    ['K8s', '/docs/certification/K8s/CKA_learning_note'],
    ['Docker build', '/docs/homelab/linux/faster-secure-arm64-docker-builds'],
    ['FIT5225 Docker', '/docs/Uni-course-notes/fit5225_note'],
    ['employee leaving', '/docs/M365/m365-user-handover-and-mailbox-storage'],
    ['How do I transfer group ownership?', '/docs/M365/m365-user-handover-and-mailbox-storage'],
    ['M365 mailbox full', '/docs/M365/m365-user-handover-and-mailbox-storage'],
    ['phone not ringing', '/docs/homelab/networking/teams-and-voip-troubleshooting'],
    ['printer feeds two labels', '/docs/homelab/hardware/label-printer-skips-labels'],
    ['large uploads fail', '/docs/homelab/self-hosted/wordpress-upload-temp-storage'],
    ['golden image', '/docs/homelab/proxmox/cloud-init'],
    ['vault recovery', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['vault rec', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['Docker vault recovery', '/docs/homelab/self-hosted/Bitwarden-Lite'],
    ['service desk', '/docs/homelab/linux/install-and-setup-GLPI'],
    ['move network shares', '/docs/homelab/windows-server/windows-file-server-migration'],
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
  const sections = new Set();
  for (const result of results) {
    if (result.type === 'page') currentPage = result.url;
    assert.equal(result.url.split('#')[0], currentPage, 'Search result under the wrong page');
    if (result.url.includes('#')) {
      assert(!sections.has(result.url), `Duplicate section: ${result.url}`);
      sections.add(result.url);
    }
  }
  assert.deepEqual(await search('   '), []);
  assert.deepEqual(await search('---'), []);
  assert.deepEqual(await search('cloud-init', 0), []);
  const restore = await search('Bitwarden restore', 2);
  assert.equal(restore[1]?.url, '/docs/homelab/self-hosted/Bitwarden-Lite#test-a-restore');

  const backups = await search('', undefined, 'Backups');
  assert(backups.every((item) => item.type === 'page'));
  assert(backups.some((item) => item.url.endsWith('/proxmox-backup-server-setup')));
  assert(backups.some((item) => item.url.endsWith('/Bitwarden-Lite')));
  assert.equal((await search(' ', 1, 'backups')).length, 1);
  const vault = '/docs/homelab/self-hosted/Bitwarden-Lite';
  assert.deepEqual((await search('', undefined, 'Docker,Backups')).map((hit) => hit.url), [vault]);
  assert.equal((await search('vault recovery', 1, 'DOCKER'))[0]?.url, vault);
  assert.equal(
    (await search('employee leaving', 1, 'M365'))[0]?.url,
    '/docs/M365/m365-user-handover-and-mailbox-storage',
  );
  const exams = await search('vault recovery', undefined, 'Certification');
  assert(exams.every((item) => item.url.startsWith('/docs/certification/')));
  assert.deepEqual(await search('resume', 1, 'unknown-tag'), []);
  assert.deepEqual(await search('backup', 1, 'unknown-tag'), []);
  const filtered = await search('backup', undefined, 'Proxmox,Backups');
  assert(filtered.length > 1, 'Missing full-text results under both tag filters');
  assert(filtered.every((item) => item.url.split('#')[0].endsWith('/proxmox-backup-server-setup')));
  for (const hit of [...results, ...backups, ...(await search('network outage'))]) {
    assert(!isLocalNote(hit.url), 'Local work note in public search results');
  }
  console.log(`${cases.length} search rankings, tag filters and section links passed`);
}

function checkPortfolio(html, paths) {
  const anchors = new Map();
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (href.startsWith('#')) assert(html.includes(`id="${href.slice(1)}"`), href);
    if (href.startsWith('/docs/')) {
      const { pathname: path, hash } = new URL(href, origin);
      const anchor = hash.slice(1);
      assert(paths.includes(path), `Portfolio link missing from sitemap: ${href}`);
      if (anchor) {
        if (!anchors.has(path)) anchors.set(path, new Set());
        anchors.get(path).add(anchor);
      }
    }
  }
  const projects = html.match(/<section\b[^>]*\bid="projects"[^>]*>([\s\S]*?)<\/section>/)?.[1];
  for (const path of [
    '/docs/homelab/proxmox/cloud-init',
    '/docs/M365/m365-tenant-security',
    '/docs/homelab/self-hosted/Bitwarden-Lite',
  ]) {
    assert(projects?.includes(`href="${path}"`), `Missing featured note: ${path}`);
  }
  return anchors;
}

async function checkRelatedNotes(html) {
  const links = new Set(Array.from(html.matchAll(/<a\b[^>]*\shref="(\/docs\/tags\?[^"]+)"/g), ([, href]) => href));
  assert(links.size, 'Missing homepage searches');
  for (const href of links) {
    const params = new URL(href, origin).searchParams;
    const results = await search(params.get('query') ?? '', 1, params.get('tag'));
    assert(results[0]?.url.startsWith('/docs/') && !isLocalNote(results[0].url), href);
  }
  console.log(`${links.size} homepage searches returned public notes`);
}

function checkFooter(html, path) {
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
  assert(footer, `Missing footer on ${path}`);
  const builtAt = footer.match(/<time\b[^>]*dateTime="([^"]+)"/i)?.[1];
  assert(Number.isFinite(Date.parse(builtAt)), 'Missing or invalid build date');
  const commit = process.env.EXPECTED_COMMIT;
  if (commit) {
    const version = process.env.EXPECTED_VERSION;
    assert(version, 'Missing expected release version');
    const url = `https://github.com/GreenH47/homepage.fumadocs/commit/${commit}`;
    const link = footer.match(/<a\b[^>]*href="([^"]+\/commit\/[a-f0-9]{40})"[^>]*>([^<]+)<\/a>/i);
    assert.equal(link?.[1], url, 'Footer links to the wrong commit');
    assert.equal(link?.[2], version, 'Incorrect release version in footer');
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
for (const path of ['/docs', '/robots.txt', '/sitemap.xml']) {
  const response = await fetch(origin + path, { signal: AbortSignal.timeout(15_000) });
  assert.equal(response.status, 200, path);
  const body = await response.text();
  if (path === '/docs') assert.match(body, /Proxmox/);
  if (path === '/robots.txt') assert(body.includes('Sitemap: https://greenhuang.com/sitemap.xml'));
  if (path === '/sitemap.xml') {
    assert.match(body, /<urlset\b/);
    const urls = Array.from(body.matchAll(/<loc>([^<]+)<\/loc>/g), ([, url]) => new URL(url));
    const paths = urls.map((url) => url.pathname);
    assert(urls.every((url) => url.origin === 'https://greenhuang.com'));
    assert.equal(new Set(paths).size, paths.length, 'Duplicate sitemap paths');
    assert(paths.includes('/') && paths.includes('/docs') && paths.includes('/docs/tags'));
    assert(!paths.some((path) => isLocalNote(path) || path.endsWith('.draft')), 'Local note or draft in sitemap');
    assert(paths.some((p) => p.startsWith('/docs/')));

    // A stale URL must fail even if it redirects to a working page.
    let anchors;
    for (const url of urls.sort((a, b) => a.pathname.length - b.pathname.length)) {
      const page = await fetch(origin + url.pathname, {
        redirect: 'manual',
        signal: AbortSignal.timeout(15_000),
      });
      assert.equal(page.status, 200, url.pathname);
      const html = await page.text();
      checkFooter(html, url.pathname);
      if (url.pathname === '/') {
        anchors = checkPortfolio(html, paths);
        await checkRelatedNotes(html);
        await checkImageOptimisation(html);
      }
      for (const anchor of anchors.get(url.pathname) ?? []) {
        assert(html.includes(`id="${anchor}"`), `Missing skill destination: ${url.pathname}#${anchor}`);
      }
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
      assert.ok(canonical, `Missing canonical URL for ${url.pathname}`);
      assert.equal(new URL(canonical).href, url.href, url.pathname);
      const image = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      assert(image?.startsWith('https://'), url.pathname);
      assert(html.includes(`<meta name="twitter:image" content="${image}"`), url.pathname);
      assert(html.includes('<meta name="twitter:card" content="summary_large_image"'), url.pathname);
      if (url.pathname !== '/') {
        const preview = `/og${url.pathname}.png`;
        assert.equal(image, url.origin + preview, url.pathname);
        const response = await fetch(origin + preview, { signal: AbortSignal.timeout(15_000) });
        assert.equal(response.status, 200, preview);
        assert.match(response.headers.get('content-type'), /^image\/png/, preview);
        const png = Buffer.from(await response.arrayBuffer());
        assert.equal(png.readUInt32BE(16), 1200, preview);
        assert.equal(png.readUInt32BE(20), 630, preview);
      }
    }
  }
  console.log(path, response.status);
}
