import { expect, test } from '@playwright/test';

const routes = [
  { hash: '#/', title: 'Home' },
  { hash: '#/technology', title: 'How it works' },
  { hash: '#/simulator', title: 'Live Simulator' },
  { hash: '#/development', title: 'Development' },
  { hash: '#/media', title: 'Videos' },
  { hash: '#/community', title: 'Community' },
  { hash: '#/support', title: 'Support' },
  { hash: '#/about', title: 'About' },
];

test('home page renders under the GitHub Pages base path', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('./');
  await expect(page).toHaveTitle(/Home/);
  await expect(page.getByRole('heading', { level: 1, name: /High-speed racing/ })).toBeVisible();

  const scripts = await page.locator('script[type="module"]').getAttribute('src');
  expect(scripts).toContain('/PylonTrack-Public/assets/');
  expect(errors).toEqual([]);
});

test('every route renders its own title and unknown routes show not-found', async ({ page }) => {
  for (const route of routes) {
    await page.goto(`./${route.hash}`);
    await expect(page).toHaveTitle(new RegExp(route.title));
  }

  await page.goto('./#/no-such-page');
  await expect(page.getByText('Page not found')).toBeVisible();
});

test('only unconfigured external links are pending; configured links are safe', async ({
  page,
}) => {
  await page.goto('./#/community');
  await expect(page.locator('[data-link-state="pending"]')).toHaveCount(0);
  await expect(page.getByText('Contact', { exact: true })).toHaveCount(0);

  const facebook = page.locator('a[href="https://www.facebook.com/groups/968882539789307"]');
  await expect(facebook.first()).toHaveAttribute('data-link-state', 'active');
  await expect(facebook.first()).toHaveAttribute('target', '_blank');
  await expect(facebook.first()).toHaveAttribute('rel', 'noopener noreferrer');
});

test('videos page loads the playlist only on request and keeps a direct fallback', async ({
  page,
}) => {
  await page.goto('./#/media');
  await expect(page.locator('iframe')).toHaveCount(0);
  const fallback = page
    .locator('a[href="https://youtube.com/playlist?list=PLZU4ueMlE6r4"]')
    .first();
  await expect(fallback).toHaveAttribute('data-link-state', 'active');

  await page.getByRole('button', { name: /Load the PylonTrack playlist/ }).click();
  await expect(page.locator('iframe[title="PylonTrack YouTube playlist"]')).toHaveAttribute(
    'src',
    /youtube-nocookie\.com\/embed\/videoseries\?list=PLZU4ueMlE6r4/,
  );
});

test('development dashboard shows milestone statuses and separates physical validation', async ({
  page,
}) => {
  await page.goto('./#/development');
  await expect(
    page.getByRole('heading', { name: 'Physical PylonTrack development' }),
  ).toBeVisible();
  await expect(page.getByText('Not physical validation')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Hardware and firmware development' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'UWB hardware selection' })).toBeVisible();
});

test('Engineering Journey deep links focus the journey and keep the current marker aligned', async ({
  page,
}) => {
  await page.goto('./#/development?section=engineering-journey');
  const journey = page.getByRole('region', { name: 'The Engineering Journey' });
  await expect(journey).toBeFocused();
  await journey.getByRole('link', { name: 'Jump to the current stage' }).click();
  const current = journey.locator('[aria-current="step"]');
  await expect(current).toBeFocused();
  await expect(
    current.getByRole('heading', { name: 'Hardware & Mechanical Preparation' }),
  ).toBeVisible();
  await expect(current.getByText('CURRENT STAGE')).toBeVisible();
  await expect(current.locator('svg')).toBeInViewport();
  await expect(journey.getByRole('link', { name: 'Open the race simulator' })).toHaveAttribute(
    'href',
    '#/simulator',
  );
  await expect(journey.getByRole('link', { name: 'Open the Accuracy Explorer' })).toHaveAttribute(
    'href',
    '#/accuracy-explorer',
  );
});

test('simulator starts the preparation countdown and shows the timing table', async ({ page }) => {
  await page.goto('./#/simulator');
  await expect(page.getByRole('status')).toHaveText(/Ready/);
  await page.getByRole('button', { name: 'Start 60 s preparation' }).click();
  await expect(page.getByRole('status')).toHaveText(/Preparation countdown:/);
  await page.getByRole('button', { name: 'Starter: jump to 10 s' }).click();
  await expect(page.getByRole('status')).toHaveText(/Preparation countdown: 10 seconds/);
  await expect(page.getByRole('table', { name: /Live timing/ })).toBeVisible();
  await expect(page.getByRole('table', { name: /Live timing/ })).toContainText('Training aircraft');
});

test('double-cut race keeps the DOUBLE CUT lamp blinking until reset', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('./#/simulator');
  await page.getByRole('button', { name: 'Double cut', exact: true }).click();
  await page.getByRole('button', { name: 'Start 60 s preparation' }).click();
  await page.getByRole('button', { name: 'Starter: jump to 10 s' }).click();

  const status = page.getByRole('status');
  await expect(status).toHaveText(/Race complete/, { timeout: 150_000 });

  const lamps = page.getByRole('region', { name: 'Training aircraft signal lights' });
  await expect(lamps.locator('.sr-only')).toHaveText(/TURN lamp blink, CUT bar lit, DOUBLE CUT/);
  const roundLamp = lamps.locator('[data-lamp="turn"]');
  await expect(roundLamp).toHaveAttribute('data-state', 'blink');
  await expect(roundLamp).toHaveClass(/motion-safe:animate-lamp-flash/);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText(/Ready/);
  await expect(lamps.locator('.sr-only')).toHaveText(/TURN lamp off, CUT bar off/);
  await expect(roundLamp).toHaveAttribute('data-state', 'off');
});

test('finished heat offers print, time slip and CSV export', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(`
    window.__printCount = 0;
    window.print = () => {
      window.__printCount += 1;
      window.__printSheetAtPrint = document.getElementById('print-sheet') !== null;
    };
  `);
  await page.goto('./#/simulator');
  await page.getByRole('button', { name: 'Three-aircraft full heat' }).click();
  await page.getByRole('button', { name: 'Start 60 s preparation' }).click();
  await page.getByRole('button', { name: 'Starter: jump to 10 s' }).click();
  await expect(page.getByRole('status')).toHaveText(/Race complete/, { timeout: 150_000 });

  await page.getByRole('button', { name: 'Print time slip for Aircraft 1' }).click();
  const printed = await page.evaluate<{ count: number; sheet: boolean }>(
    '({ count: window.__printCount, sheet: window.__printSheetAtPrint })',
  );
  expect(printed).toEqual({ count: 1, sheet: true });
  await expect(page.locator('#print-sheet')).toHaveCount(0);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('pylontrack-demo-heat-mixed.csv');
});

test('navigation adapts to the viewport', async ({ page }, testInfo) => {
  await page.goto('./#/');
  const menuButton = page.getByRole('button', { name: 'Open navigation menu' });
  const primaryNav = page.getByRole('navigation', { name: 'Primary' });

  if (testInfo.project.name.includes('mobile')) {
    await expect(menuButton).toBeVisible();
    await menuButton.click();
    await expect(page.locator('#mobile-navigation')).toBeVisible();
    await page
      .getByRole('link', { name: /How it works/ })
      .first()
      .click();
    await expect(page).toHaveURL(/#\/technology$/);
    await expect(page.locator('#mobile-navigation')).toBeHidden();
  } else {
    await expect(primaryNav).toBeVisible();
    await expect(menuButton).toBeHidden();
  }
});
