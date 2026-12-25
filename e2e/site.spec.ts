import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { formatLapTime, formatP1ReactionTime, formatSeconds } from '../src/simulator/format';

const recordPrint = `
  window.__printed = null;
  window.print = () => {
    const sheet = document.getElementById('print-sheet');
    window.__printed = {
      count: (window.__printed?.count ?? 0) + 1,
      sheet: sheet !== null,
      text: sheet?.innerText,
      sizing: Array.from(document.head.querySelectorAll('style'))
        .find((style) => style.textContent.startsWith('@page { size: 80mm'))?.textContent,
      rows: Array.from(sheet?.querySelectorAll('[data-receipt-lap]') ?? [], (row) =>
        Array.from(row.cells, (cell) => cell.textContent.trim())),
    };
    window.dispatchEvent(new Event('afterprint'));
  };
`;

async function printSlip(page: Page, aircraft: string) {
  await page.getByRole('button', { name: `Print time slip for ${aircraft}` }).click();
  await expect.poll(() => page.evaluate('window.__printed?.count')).toBe(1);
  const printed = await page.evaluate<{
    count: number;
    sheet: boolean;
    text: string;
    sizing: string;
    rows: string[][];
  }>('window.__printed');
  expect(printed).toMatchObject({ count: 1, sheet: true });
  expect(printed.sizing).toMatch(/@page \{ size: 80mm \d+mm; margin: 0; \}/);
  expect(printed.text).toContain('START 0.00 s');
  await expect(page.locator('#print-sheet')).toHaveCount(0);
  return printed;
}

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
  const announcement = page.locator('#website-update-first-verified-physical-uwb');
  await expect(announcement).toHaveCount(1);
  await expect(announcement.getByRole('heading', { name: /A Christmas Milestone/ })).toBeVisible();
  await expect(announcement.locator('time[datetime="2026-12-25T16:59:41Z"]')).toBeVisible();
  await expect(announcement.locator('time[datetime="2026-12-25"]')).toHaveText('25 December 2026');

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
  await expect(page.getByRole('heading', { name: 'Physical bench testing' })).toBeVisible();
  await expect(
    page.getByText('The verified recording covers one indoor transmission.', { exact: false }),
  ).toBeVisible();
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
  await expect(
    journey.getByText('Several engineering workstreams remain active in parallel', {
      exact: false,
    }),
  ).toBeVisible();
  const preparation = journey.getByRole('listitem').filter({
    has: page.getByRole('heading', { name: 'Hardware & Mechanical Preparation' }),
  });
  await expect(preparation.getByText('Established', { exact: true })).toBeVisible();
  await expect(preparation).toContainText('The initial UWB development hardware is available');
  await journey.getByRole('link', { name: 'Jump to the current stage' }).click();
  const current = journey.locator('[aria-current="step"]');
  await expect(current).toBeFocused();
  await expect(
    current.getByRole('heading', { name: 'Hardware Integration & Bench Testing' }),
  ).toBeVisible();
  await expect(current.getByText('CURRENT STAGE')).toBeVisible();
  await expect(current.getByText('In progress', { exact: true })).toBeVisible();
  await expect(current.locator('svg')).toBeInViewport();
  await expect(journey.getByRole('link', { name: 'Open the race simulator' })).toHaveAttribute(
    'href',
    '#/simulator',
  );
  await expect(journey.getByRole('link', { name: 'Open the Accuracy Explorer' })).toHaveAttribute(
    'href',
    '#/accuracy-explorer',
  );
  const achievements = journey.getByRole('region', { name: 'Supporting achievements' });
  const hardwareAchievement = achievements.getByRole('article').filter({
    has: page.getByRole('heading', { name: 'First Verified Physical UWB Communication' }),
  });
  await expect(hardwareAchievement.locator('time')).toHaveAttribute('datetime', '2026-12-25');
  await expect(
    hardwareAchievement.getByRole('link', { name: 'Read the Christmas milestone announcement' }),
  ).toHaveAttribute('href', '#/?section=website-update-first-verified-physical-uwb');
});

test('simulator starts the preparation countdown and shows the timing table', async ({ page }) => {
  await page.goto('./#/simulator');
  await expect(page.getByRole('status')).toHaveText(/Ready/);
  const start = page.getByRole('button', { name: 'Start 60 s preparation' });
  const round = page.getByRole('spinbutton', { name: 'Round', exact: true });
  await expect(round).toHaveValue('1');
  await expect(page.getByRole('spinbutton', { name: 'Heat', exact: true })).toHaveValue('1');
  await round.fill('0');
  await expect(start).toBeDisabled();
  await round.fill('1');
  await start.click();
  await expect(page.getByRole('status')).toHaveText(/Preparation countdown:/);
  await page.getByRole('button', { name: 'Starter: jump to 10 s' }).click();
  await expect(page.getByRole('status')).toHaveText(/Preparation countdown: 10 seconds/);
  await expect(page.getByRole('table', { name: /Live timing/ })).toBeVisible();
  await expect(page.getByRole('table', { name: /Live timing/ })).toContainText('Training aircraft');
});

test('double-cut race keeps the DOUBLE CUT lamp blinking until reset', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(recordPrint);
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

  const history = page.getByRole('region', { name: 'Completed lap times' });
  const laps = history
    .getByRole('row')
    .filter({ has: page.getByRole('rowheader', { name: 'Training aircraft', exact: true }) })
    .getByRole('cell');
  const reaction = history
    .getByRole('row', { name: 'Training aircraft P1 Reaction Time' })
    .getByRole('cell');
  await expect(laps.nth(1)).toHaveText(/^0:\d\d\.\d{3} CUT$/);
  await expect(laps.nth(1)).not.toHaveAttribute('data-best-lap', 'true');
  await expect(laps.nth(5)).toHaveText('—');
  await expect(reaction.nth(0)).toHaveText(/^0\.\d{2}$/);
  await expect(reaction.nth(1)).toHaveText('—');

  const print = await printSlip(page, 'Training aircraft');
  expect(print.rows).toHaveLength(6);
  expect(print.rows[1]).toEqual(['02', (await laps.nth(1).innerText()).slice(3), '—']);
  expect(print.rows.at(-1)).toEqual(['06', 'CUT 2', '—']);
  expect(print.text).toContain('DQ – DOUBLE CUT');
  expect(print.text).toMatch(/Final adjusted time \(s\)\s+—/);

  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(status).toHaveText(/Ready/);
  await expect(lamps.locator('.sr-only')).toHaveText(/TURN lamp off, CUT bar off/);
  await expect(roundLamp).toHaveAttribute('data-state', 'off');
  await expect(laps.nth(1)).toHaveText('—');
  await expect(reaction.nth(0)).toHaveText('—');
  await expect(history.locator('[data-best-lap]')).toHaveCount(0);
});

test('finished heat offers print, time slip and CSV export', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(recordPrint);
  await page.goto('./#/simulator');
  await page.getByRole('button', { name: 'Three-aircraft full heat' }).click();
  const round = page.getByRole('spinbutton', { name: 'Round', exact: true });
  const heat = page.getByRole('spinbutton', { name: 'Heat', exact: true });
  await round.fill('2');
  await heat.fill('3');
  await page.getByRole('button', { name: 'Start 60 s preparation' }).click();
  await heat.fill('4');
  await page.getByRole('button', { name: 'Starter: jump to 10 s' }).click();
  await expect(page.getByRole('status')).toHaveText(/Race complete/, { timeout: 150_000 });
  await round.fill('5');

  const history = page.getByRole('region', { name: 'Completed lap times' });
  const aircraft1 = history.getByRole('row', { name: /^Aircraft 1 0:/ });
  const lap3 = aircraft1.getByRole('cell').nth(2);
  const best = aircraft1.locator('[data-best-lap="true"]').first();
  await expect(lap3).toHaveText(/^0:\d\d\.\d{3} CUT$/);
  await expect(lap3.getByText('CUT', { exact: true })).toHaveCSS('color', 'rgb(251, 191, 36)');
  await expect(lap3).not.toHaveAttribute('data-best-lap', 'true');
  await expect(best).toHaveCSS('color', 'rgb(52, 211, 153)');
  await expect(history.getByRole('row', { name: /^Aircraft 2 0:/ })).not.toContainText('CUT');
  await expect(
    history
      .getByRole('row', { name: /^Aircraft 3 0:/ })
      .getByRole('cell')
      .nth(6),
  ).toContainText('CUT');
  const bestTime = await best.innerText();
  await expect(page.getByRole('region', { name: 'Aircraft 1 signal lights' })).toContainText(
    bestTime,
  );
  await expect(
    page
      .getByRole('region', { name: 'Live timing table' })
      .getByRole('row', { name: /Aircraft 1/ }),
  ).toContainText(bestTime);
  await expect(
    page
      .getByRole('region', { name: 'Heat results table' })
      .getByRole('row', { name: /Aircraft 1/ }),
  ).toContainText(bestTime);

  const reaction = history
    .getByRole('row', { name: 'Aircraft 1 P1 Reaction Time' })
    .getByRole('cell')
    .nth(2);
  await expect(reaction).toHaveText(/^0\.\d{2}$/);
  const printed = await printSlip(page, 'Aircraft 1');
  expect(printed.text).toContain('Best clean lap');
  expect(printed.text).toContain('SIMULATED RESULT');
  expect(printed.text).toMatch(/Round 2\s+Heat 3\s+Lane 1/);
  expect(printed.text).toContain('Aircraft 1 – RED');
  expect(printed.rows).toHaveLength(10);

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('pylontrack-demo-heat-mixed.csv');
  const [header, firstRow, ...otherRows] = (await readFile(await download.path(), 'utf8'))
    .trimEnd()
    .split('\r\n');
  if (!header || !firstRow) throw new Error('CSV is missing its header or first result');
  const columns = header.split(',');
  expect(
    [firstRow, ...otherRows].map((row) => {
      const fields = row.split(',');
      return ['round_number', 'heat_number', 'grid_position', 'start_offset_ms', 'lane_colour'].map(
        (column) => fields[columns.indexOf(column)],
      );
    }),
  ).toEqual([
    ['2', '3', '1', '0', 'RED'],
    ['2', '3', '2', '1000', 'YELLOW'],
    ['2', '3', '3', '2000', 'BLUE'],
  ]);
  const cells = firstRow.split(',');
  const exportedLapMs = cells[columns.indexOf('lap_3_ms')];
  expect(exportedLapMs).toMatch(/^\d+$/);
  expect(await lap3.innerText()).toBe(`${formatLapTime(Number(exportedLapMs))} CUT`);
  expect(cells[columns.indexOf('lap_3_cut_count')]).toBe('1');
  expect(cells[columns.indexOf('lap_2_cut_count')]).toBe('0');
  const bestLapMs = Number(cells[columns.indexOf('best_lap_ms')]);
  expect(formatLapTime(bestLapMs)).toBe(bestTime);
  expect(printed.text).toContain(formatSeconds(bestLapMs));
  const lapReactionS = cells[columns.indexOf('lap_3_p1_reaction_s')];
  expect(lapReactionS).toMatch(/^\d+\.\d+$/);
  const lapReaction = formatP1ReactionTime(Number(lapReactionS) * 1000);
  expect(await reaction.innerText()).toBe(lapReaction);
  expect(printed.rows[2]).toEqual([
    '03',
    `${formatSeconds(Number(exportedLapMs))} CUT`,
    lapReaction,
  ]);

  await page.getByRole('button', { name: 'Print heat results' }).click();
  await expect.poll(() => page.evaluate('window.__printed?.count')).toBe(2);
  expect(await page.evaluate('window.__printed?.text')).toContain('Full heat results');
  await expect(page.locator('#print-sheet')).toHaveCount(0);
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
    const linkBounds = await primaryNav.getByRole('link').last().boundingBox();
    const viewport = page.viewportSize();
    if (!linkBounds || !viewport) throw new Error('Expected desktop navigation and a viewport');
    expect(linkBounds.x + linkBounds.width).toBeLessThanOrEqual(viewport.width);
  }
});
