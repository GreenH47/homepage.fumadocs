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
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('combobox', { name: 'Search' })).toHaveValue('remote support');
  await expect(dialog.getByRole('listbox')).toContainText('GLPI');
  await page.keyboard.press('Escape');
  await expect(remoteSupport).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(skills.getByRole('link', { name: /^Remote monitoring and management/ })).toBeFocused();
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

test('recover from a broken link with keyboard search', async ({ page, isMobile }) => {
  const path = isMobile ? '/docs/homelab/missing-note' : '/missing-page';
  await page.emulateMedia({ colorScheme: isMobile ? 'dark' : 'light' });
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(404);
  const content = page.locator('#missing-page');
  await skipNavigation(page, content);
  await expect(page).toHaveTitle(/404.*Green Huang/);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute('content', /noindex/);
  await checkAccessibility(page);

  await page.keyboard.press('Tab');
  const input = content.getByRole('searchbox');
  await expect(input).toHaveAccessibleName(/\S/);
  await expect(input).toBeFocused();
  await input.fill('no internet');
  await input.press('Enter');
  const dialog = page.getByRole('dialog');
  const query = dialog.getByRole('combobox', { name: 'Search', exact: true });
  await expect(query).toHaveValue('no internet');
  await expect(dialog.getByRole('listbox').getByRole('option').first()).toContainText('Trace a network outage');
  await query.press('Enter');
  await expect(page).toHaveURL(/\/office-network-outages-and-wifi$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Trace a network outage');
});

test('browse the topic directory with the keyboard', async ({ page }) => {
  await page.goto('/docs/tags', { waitUntil: 'domcontentloaded' });
  await checkAccessibility(page);
  const filter = page.getByRole('textbox', { name: 'Filter tags and keywords' });
  await filter.fill('no matching topic');
  await expect(page.getByText(/No matching tags or keywords/)).toBeVisible();
  await filter.press('Tab');
  const clear = page.getByRole('button', { name: 'Clear filter' });
  await expect(clear).toBeFocused();
  await clear.press('Enter');
  await expect(filter).toBeFocused();
  await expect(filter).toHaveValue('');
  await filter.fill('VAULT REC');
  await expect(page.locator('#tag-list')).toBeHidden();
  const keyword = page.getByRole('button', { name: 'vault recovery' });
  await keyword.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('combobox', { name: 'Search' })).toHaveValue('vault recovery');
  await expect(dialog.getByRole('listbox')).toContainText('Bitwarden Lite');
  await page.keyboard.press('Escape');
  await expect(keyword).toBeFocused();
});
