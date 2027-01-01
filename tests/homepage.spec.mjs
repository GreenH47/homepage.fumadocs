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
  await expect(hero).toContainText('Microsoft 365');
  await expect(hero).toContainText('Windows Server');
  await expect(hero).toContainText('small and medium-sized businesses');
  await expect(hero).toContainText('point-of-sale (POS)');
  const about = page.locator('#about');
  const pipeline = about.getByRole('link', { name: /build and push time/ });
  await expect(pipeline).toHaveAttribute(
    'href',
    '/docs/homelab/linux/faster-secure-arm64-docker-builds#where-the-time-went',
  );
  await expect(hero.getByRole('link', { name: /Resume/ })).toHaveAttribute('href', /IT-Support\.pdf$/);
  await hero.getByRole('link', { name: 'Work history' }).click();
  await expect(page.locator('#employment h2')).toBeInViewport();
  const employment = page.locator('#employment');
  await expect(employment).toContainText('Level 1 and 2');
  await expect(employment).toContainText('Group Policy');
  await expect(employment).toContainText('Microsoft Entra ID');
  await expect(employment).toContainText('retail POS terminals');
  await employment.locator('summary').click();
  await expect(employment.getByText(/Warehouse Assistant/)).toBeVisible();
  await employment.locator('summary').click();
  await employment.getByRole('link', { name: 'Read recommendations' }).click();
  await expect(page.locator('#recommendations h2')).toBeInViewport();

  const skills = page.locator('#Skills');
  await expect(skills.getByRole('listitem')).toHaveCount(8);
  await expect(skills.getByRole('link', { name: /related notes$/ })).toHaveCount(8);
  await expect(skills.getByRole('link')).toHaveCount(16);
  await expect(skills.locator('a[href^="http"]')).toHaveCount(0);
  await skills.getByText('Show more skills').click();
  await expect(skills.getByRole('listitem')).toHaveCount(34);
  await expect(skills.getByRole('link', { name: /related notes$/ })).toHaveCount(32);
  await expect(skills.getByRole('link', { name: /Point-of-sale hardware/ })).toHaveAttribute(
    'href',
    '/docs/homelab/networking/office-network-outages-and-wifi#recover-the-wired-devices-first',
  );
  await expect(skills.getByRole('link', { name: /Protecting networks/ })).toHaveAttribute(
    'href',
    '/docs/homelab/proxmox/OPNsense',
  );
  await expect(skills.getByRole('link', { name: /Finding hardware faults/ })).toHaveAttribute(
    'href',
    '/docs/homelab/hardware/workstation-memory-restarts',
  );
  await expect(skills.getByRole('link', { name: /content management system/ })).toHaveAttribute(
    'href',
    '/docs/homelab/self-hosted/wordpress-upload-temp-storage',
  );
  await expect(skills.getByRole('link', { name: /virtual private network/ })).toHaveAttribute(
    'href',
    '/docs/homelab/self-hosted/WGDashboard#verifying-the-vpn',
  );
  await expect(skills.getByRole('link', { name: /Moving email/ })).toHaveAttribute(
    'href',
    '/docs/M365/microsoft-365-mailbox-migration',
  );
  await expect(skills.locator('a[href^="/docs/test"], a[href^="/docs/worknotes"]')).toHaveCount(0);
  await checkWidth(page);
  await skills.getByText('Show fewer skills').click();
  await expect(skills.getByRole('listitem')).toHaveCount(8);
  await skills.getByRole('link', { name: /desktop and laptop PCs/ }).click();
  await expect(page).toHaveURL(/windows_lab#join-win-11-to-ad$/);
  await expect(page.locator('#join-win-11-to-ad')).toBeInViewport();
  await checkWidth(page);
});

test('Networking finds related notes and keeps a direct link to the Wi-Fi checks', async ({ page }) => {
  const skills = page.locator('#Skills');
  const networking = skills.getByRole('link', { name: 'Networking related notes' });
  await expect(networking).toHaveAttribute('href', '/docs/tags?tag=Networking');
  await networking.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('combobox', { name: 'Filter by tag' })).toHaveValue('Networking');
  await expect(dialog.getByRole('listbox')).toContainText('Trace a network outage');
  await expect(dialog.getByRole('listbox')).toContainText('VoIP');
  await page.keyboard.press('Escape');
  await expect(networking).toBeFocused();
  await expect(page).toHaveURL('/');
  await skills.getByRole('link', { name: /Ethernet and Wi-Fi/ }).click();
  await expect(page).toHaveURL(/\/docs\/homelab\/networking\/office-network-outages-and-wifi$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Trace a network outage');
  await page.getByRole('link', { name: 'Compare wired and wireless transfers' }).click();
  await expect(page.locator('#measure-the-wireless-path-separately')).toBeInViewport();
  await checkWidth(page);
});

test('project topics open the same search in place and from a shared link', async ({ page }) => {
  const projects = page.locator('#projects');
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('combobox', { name: 'Search', exact: true });
  const results = dialog.getByRole('listbox');
  const cloud = projects.getByRole('link', { name: 'cloud-init related notes' });
  await expect(cloud).toHaveAttribute('href', '/docs/tags?query=cloud-init');
  const shared = await cloud.getAttribute('href');
  const docker = await projects.getByRole('link', { name: 'Docker related notes' }).getAttribute('href');
  await cloud.click();
  await expect(input).toHaveValue('cloud-init');
  await expect(results).toContainText('Provision Proxmox VMs');
  await expect(page).toHaveURL('/');
  await page.keyboard.press('Escape');
  await expect(cloud).toBeFocused();
  await page.goto(shared, { waitUntil: 'domcontentloaded' });
  await expect(input).toHaveValue('cloud-init');
  await expect(results).toContainText('Provision Proxmox VMs');
  await page.goto(docker, { waitUntil: 'domcontentloaded' });
  await expect(dialog.getByRole('combobox', { name: 'Filter by tag' })).toHaveValue('Docker');
  await expect(results).toContainText('Bitwarden Lite');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('textbox', { name: 'Filter tags and keywords' })).toBeVisible();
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
  const results = dialog.getByRole('listbox').getByRole('option');
  const first = results.first();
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
  await expect(results.nth(1)).toContainText('Test a restore');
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

test('browse a tag, narrow by keyword and clear the filter', async ({ page, isMobile }) => {
  if (process.platform !== 'darwin') {
    await expect(page.locator('[data-search-full] kbd').first()).toHaveText('Ctrl');
  }
  const open = page.getByRole('button', { name: /search/i }).first();
  if (isMobile) await open.tap();
  else await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  const input = dialog.getByRole('combobox', { name: 'Search', exact: true });
  const tags = dialog.getByRole('combobox', { name: 'Filter by tag' });
  const results = dialog.getByRole('listbox');
  await expect(input).toBeFocused();
  if (!isMobile) {
    await input.press('Tab');
    await expect(tags).toBeFocused();
    await tags.press('ArrowDown');
    await expect(tags).not.toHaveValue('');
  }
  await tags.selectOption('Backups');
  await expect(results).toContainText('Proxmox Backup Server');
  await expect(results).toContainText('Bitwarden Lite');
  await expect(results).not.toContainText('Employment');
  // Hold the response while pressing Enter so the previous list cannot win a race.
  const pending = Promise.withResolvers();
  await page.route('**/api/search?*', (route) => pending.resolve(route), { times: 1 });
  await input.fill('vault recovery');
  const request = await pending.promise;
  await input.press('Enter');
  await request.continue();
  await expect(dialog).toBeVisible();
  await expect(results).not.toContainText('Proxmox Backup Server');
  await expect(results.getByRole('option').first()).toContainText('Bitwarden Lite');
  await tags.selectOption('Microsoft 365');
  await expect(dialog.getByText('No results found')).toBeVisible();
  await expect(dialog).not.toContainText('Bitwarden Lite');
  await input.fill('employee leaving');
  await expect(results.getByRole('option').first()).toContainText('offboarding');
  await checkWidth(page);
  await input.fill('');
  await expect(results).toContainText('tenant security');
  await tags.selectOption('');
  await expect(results).toContainText('Employment');
  await tags.selectOption('Networking');
  await expect(results).toContainText('Trace a network outage');
  await input.press('Escape');
  await expect(dialog).toBeHidden();
  if (isMobile) await open.tap();
  else await page.keyboard.press('Control+k');
  await expect(tags).toHaveValue('');
  await expect(results).toContainText('Employment');
  await dialog.getByRole('button', { name: /Close Search/ }).press('Enter');
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL('/');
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
