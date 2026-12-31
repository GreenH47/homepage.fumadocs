import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('the 404 offers working recovery links without JavaScript', async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 });
  const path = isMobile ? '/old-bookmark' : '/docs/old-guide';
  const response = await page.goto(path);
  expect(response.status()).toBe(404);
  const pageBody = page.locator('#missing-page');
  await expect(pageBody.getByRole('heading', { level: 1 })).toHaveAccessibleName(/\S/);
  const image = pageBody.getByRole('img');
  await expect(image).toHaveAccessibleName(/\S/);
  await expect(image).toHaveAttribute('src', /^https:\/\/s3\.greenhuang\.com\/public\/images\//);
  const nav = pageBody.getByRole('navigation');
  for (const href of ['/', '/docs', '/docs/tags']) {
    await expect(nav.locator(`a[href="${href}"]`)).toHaveAccessibleName(/\S/);
  }
  await expect(page.locator('footer time')).toBeVisible();
  const fixes = pageBody.getByRole('list').getByRole('link');
  // The copy and number of shortcuts are editable in homepage/data.ts.
  const sitemap = await (await page.request.get('/sitemap.xml')).text();
  expect(await fixes.count()).toBeGreaterThan(0);
  for (const link of await fixes.all()) {
    await expect(link).toHaveAccessibleName(/\S/);
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^\/docs\//);
    expect(sitemap).toContain(`<loc>https://greenhuang.com${href.split('#')[0]}</loc>`);
    expect((await page.request.get(href)).status()).toBe(200);
  }
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize().width);
  await nav.locator('a[href="/docs/tags"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Browse tags and keywords');
});
