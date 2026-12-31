import { expect, test } from '@playwright/test';

test('note tags and related searches open separate searches', async ({ page }) => {
  await page.goto('/docs/homelab/self-hosted/Bitwarden-Lite', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
  const topics = page.getByRole('group', { name: 'Note tags' });
  const backups = topics.getByRole('button', { name: /^Backups \d+ notes$/ });
  const count = Number((await backups.innerText()).match(/\d+/)[0]);
  await backups.click();
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('combobox', { name: 'Search', exact: true });
  const tag = dialog.getByRole('combobox', { name: 'Filter by tag' });
  const results = dialog.getByRole('listbox').getByRole('option');
  await expect(tag).toHaveValue('Backups');
  await expect(input).toHaveValue('');
  await expect(results).toHaveCount(count);
  await expect(dialog.getByRole('listbox')).toContainText('Proxmox Backup Server');
  await input.press('Escape');
  await expect(dialog).toBeHidden();

  const keyword = page.getByRole('button', { name: 'vault recovery' });
  await expect(keyword).toBeHidden();
  await page.locator('summary').filter({ hasText: 'Related searches' }).click();
  await keyword.click();
  await expect(tag).toHaveValue('');
  await expect(input).toHaveValue('vault recovery');
  await expect(results.first()).toContainText('Bitwarden Lite');
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  await topics.getByRole('link', { name: 'All tags' }).click();
  await expect(page).toHaveURL(/\/docs\/tags$/);
  await page.getByRole('textbox', { name: 'Filter tags and keywords' }).fill('backups');
  await page.getByRole('button', { name: /^Backups \d+ notes$/ }).click();
  await expect(input).toHaveValue('');
  await expect(tag).toHaveValue('Backups');
  await expect(results).toHaveCount(count);
  await results.filter({ hasText: 'Proxmox Backup Server' }).click();
  await expect(page).toHaveURL(/\/proxmox-backup-server-setup$/);
});
