import { expect, test, type Page } from '@playwright/test';

function trackRuntimeErrors(page: Page) {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const failedHttp: string[] = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(`${page.url()} :: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    pageErrors.push(`${page.url()} :: ${String(err)}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedHttp.push(`${res.status()} :: ${res.url()}`);
    }
  });

  return { consoleErrors, pageErrors, failedHttp };
}

test('Signova desktop workflow: public pages, auth guest, communicate, lens, coach, RBAC, settings', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = trackRuntimeErrors(page);

  // 1. Landing & public routes
  const homeRes = await page.goto('/', { waitUntil: 'load' });
  expect(homeRes?.status()).toBe(200);
  await expect(page.locator('h1').first()).toBeVisible();

  const desktopOverflowHome = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );
  expect(desktopOverflowHome).toBe(true);

  const imgStats = await page.evaluate(() =>
    Array.from(document.querySelectorAll('img')).map((img) => ({
      complete: img.complete,
      naturalWidth: img.naturalWidth,
    }))
  );
  expect(imgStats.length).toBeGreaterThanOrEqual(2);
  expect(imgStats.every((i) => i.complete && i.naturalWidth > 0)).toBe(true);

  for (const route of ['/tentang', '/keterbatasan-ai', '/bantuan', '/privasi', '/ketentuan']) {
    const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
  }

  // 2. Guest entry -> /communicate
  await page.goto('/masuk', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Lanjutkan Sebagai Tamu \(Akses Cepat\)/i }).click();
  await page.waitForURL('**/communicate');
  await expect(page.locator('h1').first()).toContainText('Ruang Komunikasi BISINDO');

  const desktopOverflowComm = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth
  );
  expect(desktopOverflowComm).toBe(true);

  // Context select, Demo Mode, Sentence Builder, Confirm
  const selects = page.locator('select');
  if ((await selects.count()) >= 3) {
    await selects.nth(2).selectOption({ index: 1 });
  }
  const activateDemoBtn = page.getByRole('button', { name: /Aktifkan Mode Demonstrasi/i }).first();
  if (await activateDemoBtn.isVisible().catch(() => false)) {
    await activateDemoBtn.click();
  } else {
    await page.getByLabel('Mode Demonstrasi').first().check();
  }

  const insertInput = page.locator('input[placeholder*="Sisipkan kata"]').first();
  const sisipkanBtn = page.getByRole('button', { name: /Sisipkan/i }).first();
  await insertInput.fill('HALO');
  await sisipkanBtn.click();
  await insertInput.fill('TOLONG');
  await sisipkanBtn.click();

  await page.locator('button[aria-label="Geser TOLONG ke atas"]').first().click();
  await page.locator('button[aria-label="Urungkan perubahan token"]').first().click();
  await page.locator('button[aria-label="Ulangi perubahan token"]').first().click();
  await page.getByRole('button', { name: /Konfirmasi Pesan|Pesan Dikonfirmasi/i }).first().click();
  await expect(page.getByRole('button', { name: /Pesan Dikonfirmasi/i })).toHaveCount(1);

  // 5 Mode Dua Arah tabs
  await page.getByRole('button', { name: /5 Mode Dua Arah/i }).first().click();
  for (const label of [
    '1. Isyarat ke Teks',
    '2. Isyarat ke Suara',
    '3. Suara ke Teks',
    '4. Teks ke Referensi Isyarat',
    '5. Input Teks Layar Penuh',
  ]) {
    await page.getByRole('button', { name: label, exact: true }).click();
  }

  // Single-device Conversation Room
  await page.getByRole('button', { name: /Ruang Percakapan/i }).first().click();
  await page.getByRole('button', { name: /Mulai Mode 1 Perangkat/i }).first().click();
  await page
    .locator('input[placeholder*="linimasa percakapan"]')
    .first()
    .fill('Halo, saya butuh informasi apotek terdekat.');
  await page.getByRole('button', { name: /^Kirim$/i }).first().click();
  await expect(page.getByText('Halo, saya butuh informasi apotek terdekat.')).toBeVisible();

  // 3. Dashboard, Lens, Coach, Community, RBAC Guards, Settings
  await page.goto('/ringkasan', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1').first()).toBeVisible();

  await page.goto('/lens', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1').first()).toBeVisible();
  await page.locator('input[placeholder*="terima kasih"]').first().fill('terima');
  await page.getByRole('button', { name: /Lihat Detail/i }).first().click();
  await page.keyboard.press('Escape');

  await page.goto('/coach', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1').first()).toBeVisible();
  await page.getByRole('button', { name: /Mulai|Latih|Sapaan|Lanjut/i }).first().click();

  await page.goto('/community', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1').first()).toContainText('Kontribusi');

  await page.goto('/validator', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1, h2').first()).toContainText('Validator');

  await page.goto('/admin', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('h1, h2').first()).toContainText(/Admin/i);

  await page.goto('/pengaturan', { waitUntil: 'domcontentloaded' });
  const checkbox = page.locator('input[type="checkbox"]').first();
  await expect(checkbox).toBeVisible();
  const initialChecked = await checkbox.isChecked();
  await checkbox.click();
  expect(await checkbox.isChecked()).toBe(!initialChecked);

  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.failedHttp).toEqual([]);
});

test('Signova mobile viewport (390x844) layout without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = trackRuntimeErrors(page);

  for (const route of ['/', '/communicate', '/lens', '/coach']) {
    const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    const fits = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    );
    expect(fits).toBe(true);
  }

  expect(errors.consoleErrors).toEqual([]);
  expect(errors.pageErrors).toEqual([]);
  expect(errors.failedHttp).toEqual([]);
});
