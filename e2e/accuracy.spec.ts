import { expect, test } from '@playwright/test';
import { formatPublicationDate, websiteUpdates } from '../src/content/websiteUpdates';

test('Accuracy Explorer responds to presets and sliders under the Pages base path', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => {
    errors.push(error.message);
  });
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('./#/accuracy-explorer');
  await expect(page.getByRole('heading', { name: 'Detection Accuracy Explorer' })).toBeVisible();
  await expect(page).toHaveTitle(/Accuracy Explorer/);
  await expect(page.getByRole('table')).toContainText('±1.08 ms');

  const controls = page.getByRole('region', { name: 'Flight conditions' });
  const presets = [
    'Normal F3D flight',
    'Very wide flight',
    'Very high flight',
    '45° steep dive',
    '45° steep climb',
    'Shallow crossing',
    'Extreme combined flight',
  ] as const;
  for (const name of presets) {
    const button = controls.getByRole('button', { name, exact: true });
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
  }
  const table = page.getByRole('table');
  await expect(table).toContainText('±10.43 ms');
  await expect(table).toContainText('0.260 ns/m');

  await controls.getByText('Advanced system settings').click();
  const settings = [
    ['Distance along judging plane', '0', '150', '1', '10'],
    ['Altitude above receivers', '5', '150', '1', '15'],
    ['Aircraft speed', '100', '450', '1', '375'],
    ['Climb / dive angle', '-85', '85', '1', '0'],
    ['Horizontal crossing angle', '0', '85', '1', '0'],
    ['Receiver separation', '2', '30', '1', '10'],
    ['Assumed TDoA RMS error', '0.05', '2', '0.01', '0.2'],
  ] as const;
  const graph = page.getByRole('img', { name: /Graph of radio signal timing difference/ });
  const path = graph.locator('polyline').first();
  const previousCurve = await path.getAttribute('points');
  for (const [label, min, max, step] of settings) {
    const slider = controls.getByRole('slider', { name: label });
    await expect(slider).toHaveAttribute('min', min);
    await expect(slider).toHaveAttribute('max', max);
    await expect(slider).toHaveAttribute('step', step);
    await slider.press(
      label === 'Climb / dive angle' ||
        label === 'Aircraft speed' ||
        label === 'Receiver separation'
        ? 'Home'
        : 'End',
    );
  }
  await expect(page.getByRole('img', { name: /Top view flight diagram/ })).toHaveAccessibleName(
    /Crossing 150 m.*85°.*2 m apart/,
  );
  await expect(page.getByRole('img', { name: /Side view flight diagram/ })).toHaveAccessibleName(
    /150 m.*-85°/,
  );
  await expect(table).toContainText('±301,399 ms');
  await expect(table).toContainText('±63.60 m');
  expect(await path.getAttribute('points')).not.toBe(previousCurve);
  await graph.press('ArrowRight');
  await expect(page.getByText(/Current at .* ns/)).toBeVisible();
  await page.getByText('What does this demonstration tell us?').click();
  await expect(page.getByText(/The judging plane extends vertically/)).toBeVisible();
  const layout = await page.evaluate<{ scrollWidth: number; viewport: number }>(
    '({ scrollWidth: document.documentElement.scrollWidth, viewport: innerWidth })',
  );
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewport);

  await controls.getByRole('button', { name: 'Normal F3D flight', exact: true }).click();
  await expect(controls.getByRole('slider', { name: 'Receiver separation' })).toHaveValue('2');
  await expect(controls.getByRole('slider', { name: 'Assumed TDoA RMS error' })).toHaveValue('2');
  await controls.getByRole('button', { name: 'Reset' }).click();
  for (const [label, , , , initial] of settings) {
    await expect(controls.getByRole('slider', { name: label })).toHaveValue(initial);
  }
  await expect(table).toContainText('±1.08 ms');

  await page.goto('./#/');
  if (isMobile) await page.getByRole('button', { name: 'Open navigation menu' }).click();
  const nav = page.getByRole('navigation', { name: isMobile ? 'Mobile' : 'Primary' });
  await nav.getByRole('link', { name: 'Accuracy Explorer' }).click();
  await expect(page).toHaveURL(/#\/accuracy-explorer$/);
  await expect(page.getByRole('heading', { name: 'Detection Accuracy Explorer' })).toBeVisible();
  await page.goto('./#/');
  const updates = page.getByRole('region', { name: 'Latest Updates' });
  const release = websiteUpdates.find((update) => update.id === 'accuracy-explorer');
  await expect(updates).toBeVisible();
  const history = updates.getByText('Full update history', { exact: true });
  if (await history.isVisible()) await history.click();
  await expect(updates.getByText('Unpublished preview')).toHaveCount(0);
  await expect(
    updates.getByRole('heading', { name: /PylonTrack website officially launched/ }),
  ).toBeVisible();
  const releaseHeading = page.getByRole('heading', { name: /v1\.1\.0.*Accuracy Explorer/ });
  if (release?.publishedAt) {
    const releaseEntry = updates.getByRole('article').filter({ has: releaseHeading });
    await expect(releaseEntry.locator('time')).toHaveText(
      formatPublicationDate(release.publishedAt),
    );
    await releaseEntry.getByRole('link', { name: 'Open the Accuracy Explorer' }).click();
    await expect(page).toHaveURL(/#\/accuracy-explorer$/);
  } else {
    await expect(updates.getByRole('article').filter({ has: releaseHeading })).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});
