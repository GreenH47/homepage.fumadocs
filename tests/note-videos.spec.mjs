import { expect, test } from '@playwright/test';

test('video blocks fit the note and preserve the original YouTube links', async ({ page }) => {
  // Exercise the site's markup without depending on third-party playback.
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<title>Player</title>' }),
  );
  for (const path of ['/docs', '/docs/homelab/windows-server/windows_lab', '/docs/opinions/20261225-claude']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    const blocks = page.locator('#nd-page figure:has(iframe)');
    await expect(blocks.first()).toBeVisible();
    const links = page.locator('#nd-page a[href*="youtube.com/watch"]');
    await expect(blocks).toHaveCount(await links.count());
    for (const block of await blocks.all()) {
      const player = block.locator('iframe');
      const original = new URL(await block.locator('figcaption a').getAttribute('href'));
      const src = new URL(await player.getAttribute('src'));
      expect(src.origin).toBe('https://www.youtube-nocookie.com');
      expect(src.pathname).toBe('/embed/' + original.searchParams.get('v'));
      for (const key of ['list', 'index']) {
        expect(src.searchParams.get(key)).toBe(original.searchParams.get(key));
      }
      const time = original.searchParams.get('t');
      if (time) expect(src.searchParams.get('start')).toBe(time.replace(/s$/, ''));
      await expect(player).toHaveAttribute('title', /\S/);
      await expect(player).toHaveAttribute('loading', 'lazy');
      const box = await player.boundingBox();
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
    }
  }
});
