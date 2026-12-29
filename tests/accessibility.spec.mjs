import { expect, test } from '@playwright/test';
import axe from 'axe-core';

async function checkAccessibility(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.addScriptTag({ content: axe.source });
  const violations = await page.evaluate(async () => {
    const results = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return results.violations.map(({ id, nodes }) => ({
      id,
      targets: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
    }));
  });
  expect(violations).toEqual([]);
}

async function skipNavigation(page, target) {
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: /skip to content/i });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(target).toBeFocused();
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeInViewport();
}

test('skip navigation and open the extra skills using the keyboard', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await skipNavigation(page, page.locator('#hero'));
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Work history', exact: true })).toBeFocused();

  const skills = page.locator('#Skills');
  await skills.locator('summary').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  const remoteSupport = skills.getByRole('link', { name: /^RMM / });
  await expect(remoteSupport).toBeFocused();
  await expect(remoteSupport).toBeInViewport();
  await checkAccessibility(page);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/install-and-setup-GLPI#remote-support-with-atera-and-splashtop$/);
  await expect(page.getByRole('heading', { name: /Remote support with Atera/ })).toBeInViewport();
});

test('skip the docs sidebar and reach the note in dark mode', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/docs/homelab/networking/office-network-outages-and-wifi', {
    waitUntil: 'domcontentloaded',
  });
  await skipNavigation(page, page.locator('#nd-page'));
  await expect(page.locator('html')).toHaveClass(/\bdark\b/);
  await checkAccessibility(page);
});
