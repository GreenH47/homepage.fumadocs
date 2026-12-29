import { expect, test } from '@playwright/test';

async function checkWidth(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => document.fonts.ready);
});

test('work history, recommendations and skills work at both widths', async ({ page }) => {
  await checkWidth(page);
  const hero = page.locator('#hero');
  await expect(hero.getByRole('link', { name: /Resume/ })).toHaveAttribute('href', /IT-Support\.pdf$/);
  await hero.getByRole('link', { name: 'Work history' }).click();
  await expect(page.locator('#employment h2')).toBeInViewport();
  const employment = page.locator('#employment');
  await employment.locator('summary').click();
  await expect(employment.getByText(/Warehouse Assistant/)).toBeVisible();
  await employment.locator('summary').click();
  await employment.getByRole('link', { name: 'Read recommendations' }).click();
  await expect(page.locator('#recommendations h2')).toBeInViewport();

  const skills = page.locator('#Skills');
  await expect(skills.getByRole('listitem')).toHaveCount(8);
  await expect(skills.getByRole('link')).toHaveCount(8);
  await expect(skills.locator('a[href^="http"]')).toHaveCount(0);
  await skills.getByText('Show more skills').click();
  await expect(skills.getByRole('listitem')).toHaveCount(24);
  await expect(skills.getByRole('link', { name: /^PC repair / })).toHaveAttribute(
    'href',
    '/docs/homelab/hardware/workstation-memory-restarts',
  );
  await expect(skills.getByRole('link', { name: /^WordPress / })).toHaveAttribute(
    'href',
    '/docs/homelab/self-hosted/wordpress-upload-temp-storage',
  );
  await checkWidth(page);
  await skills.getByText('Show fewer skills').click();
  await expect(skills.getByRole('listitem')).toHaveCount(8);
  await skills.getByRole('link', { name: /^Windows Domain sign-in/ }).click();
  await expect(page).toHaveURL(/windows_lab#join-win-11-to-ad$/);
  await expect(page.locator('#join-win-11-to-ad')).toBeInViewport();
  await checkWidth(page);
});

test('Networking opens the outage guide and links to the Wi-Fi checks', async ({ page }) => {
  const networking = page.locator('#Skills').getByRole('link', { name: /^Networking / });
  await expect(networking).toContainText('Troubleshooting wired and Wi-Fi outages');
  await networking.click();
  await expect(page).toHaveURL(/\/docs\/homelab\/networking\/office-network-outages-and-wifi$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Trace a network outage');
  await page.getByRole('link', { name: 'Compare wired and wireless transfers' }).click();
  await expect(page.locator('#measure-the-wireless-path-separately')).toBeInViewport();
  await checkWidth(page);
});

test('search opens from the header and navigates to the tenant guide', async ({ page, isMobile }) => {
  // Fumadocs replaces the server-rendered shortcut once its handlers are mounted.
  if (process.platform !== 'darwin') {
    await expect(page.locator('[data-search-full] kbd').first()).toHaveText('Ctrl');
  }
  if (isMobile) {
    await page.getByRole('button', { name: /search/i }).first().tap();
  } else {
    await page.keyboard.press('Control+k');
  }
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('option', { name: 'Employment' })).toBeVisible();
  const input = dialog.locator('input');
  await input.fill('resume');
  const first = dialog.getByRole('option').first();
  await expect(first).toContainText('Resume');
  await input.fill('wifi outage');
  await expect(first).toContainText('Trace a network outage');
  await input.fill('computer keeps restarting');
  await expect(first).toContainText('Diagnose random workstation restarts');
  await input.fill('email not received');
  await expect(first).toContainText('Trace missing Outlook mail');
  await input.fill('no internet');
  await expect(first).toContainText('Trace a network outage');
  await input.fill('Ubuntu template');
  await expect(first).toContainText('Provision Proxmox VMs');
  await input.fill('bit warden restore');
  await expect(first).toContainText('Self-host Bitwarden Lite');
  await expect(dialog.getByRole('option').nth(1)).toContainText('Test a restore');
  await input.fill('tenant security');
  await expect(first).toContainText('Microsoft 365');
  await checkWidth(page);
  if (isMobile) await first.tap();
  else await input.press('Enter');
  await expect(page).toHaveURL(/\/docs\/M365\/m365-tenant-security$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Microsoft 365');
  await expect(page.locator('#block-access-to-exchange-online-powershell')).toBeVisible();
  await expect(page.locator('#block-access-to-microsoft-graph-powershell-access')).toBeVisible();
  await expect(dialog).toBeHidden();
  await checkWidth(page);
});

test('a featured note has its own share image and first-boot instructions', async ({ page }) => {
  await page.locator('#projects').getByRole('link', { name: /Automating Ubuntu VM setup/ }).click();
  await expect(page).toHaveURL(/\/docs\/homelab\/proxmox\/cloud-init$/);
  const image = 'https://greenhuang.com/og/docs/homelab/proxmox/cloud-init.png';
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', image);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', image);
  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  expect(schema['@type']).toBe('Article');
  expect(schema.image).toBe(image);
  expect(schema.headline).toBe(await page.locator('h1').innerText());
  await page.locator('#nd-page a[href="#clone-the-template"]').first().click();
  await expect(page.locator('#clone-the-template')).toBeInViewport();
  await expect(page.locator('#vm-validation')).toBeVisible();
  await checkWidth(page);
});

test('the featured backup guide keeps long scripts readable on demand', async ({ page }) => {
  await page.locator('#projects').getByRole('link', { name: /Self-hosting Bitwarden Lite/ }).click();
  await expect(page).toHaveURL(/\/docs\/homelab\/self-hosted\/Bitwarden-Lite$/);
  for (const name of ['bw-backup.py', 'delete-old-files.py']) {
    const script = page.locator('details').filter({ hasText: 'Show ' + name });
    await expect(script.locator('summary')).toBeVisible();
    await expect(script.locator('pre')).toBeHidden();
    await script.locator('summary').click();
    await expect(script.locator('pre')).toBeVisible();
    await script.locator('summary').click();
  }
  await checkWidth(page);
});
