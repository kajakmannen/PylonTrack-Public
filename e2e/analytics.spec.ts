import { expect, test } from '@playwright/test';

test('the footer displays an aggregate snapshot and handles unavailable data without sending test traffic', async ({
  page,
}) => {
  let collectorRequests = 0;
  await page.route('https://gateway.umami.is/**', async (route) => {
    collectorRequests += 1;
    await route.abort();
  });
  await page.addInitScript(() => {
    localStorage.setItem('pylontrack-analytics-consent', 'granted');
  });
  await page.route('**/visitor-statistics.json', async (route) => {
    await route.fulfill({
      json: {
        collectionStarted: '2026-12-01',
        periodStart: '2026-12-02',
        periodEnd: '2026-12-04',
        snapshotDate: '2026-12-05',
        estimatedVisitors: 728,
        countriesReached: 13,
      },
    });
  });

  await page.goto('./#/accuracy-explorer');
  await page.getByRole('button', { name: 'Very wide flight', exact: true }).click();
  const statistics = page.getByRole('region', { name: 'Global Project Interest' });
  await expect(statistics.getByText('Estimated unique visitors')).toBeVisible();
  await expect(statistics.getByText('728', { exact: true })).toBeVisible();
  await expect(statistics.getByText('13', { exact: true })).toBeVisible();
  await expect(statistics.getByText(/2 Dec 2026 to 4 Dec 2026 UTC/)).toBeVisible();
  await expect(statistics.getByText(/Snapshot dated 5 Dec 2026/)).toBeVisible();
  await expect(statistics.locator('time[datetime="2026-12-01"]')).toBeVisible();
  await page.goto('./#/?section=analytics-privacy');
  await expect(statistics.getByText('Analytics is inactive on this page.')).toBeVisible();
  await expect(statistics.getByText(/Anders Lindström.*kajakmannen@hotmail.com/)).toBeVisible();

  await page.unroute('**/visitor-statistics.json');
  await page.route('**/visitor-statistics.json', async (route) => {
    await route.fulfill({ json: null });
  });
  await page.reload();
  await expect(
    statistics.getByText(
      'Visitor statistics will appear once the first reporting period is complete.',
    ),
  ).toBeVisible();
  await expect(statistics.locator('dd')).toHaveCount(0);

  await page.unroute('**/visitor-statistics.json');
  await page.route('**/visitor-statistics.json', async (route) => {
    await route.fulfill({ status: 429 });
  });
  await page.reload();
  await expect(statistics.getByText('Visitor statistics unavailable.')).toBeVisible();
  await expect(statistics.locator('dd')).toHaveCount(0);
  expect(collectorRequests).toBe(0);
});

test('the production build sends deduplicated analytics only while consent is granted', async ({
  baseURL,
  context,
  page,
  request,
}) => {
  if (!baseURL) throw new Error('The local production preview URL is required.');
  const production = new URL('https://kajakmannen.github.io/PylonTrack-Public/');
  const collector = 'https://gateway.umami.is/api/send';
  const events: string[] = [];
  const errors: string[] = [];
  const navigationTargets = ['/accuracy-explorer', '/simulator', '/support'];

  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', { get: () => false });
  });
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.href === collector) {
      if (route.request().method() === 'POST') {
        const { payload } = route.request().postDataJSON() as {
          payload: { name?: string; url: string };
        };
        events.push(payload.name ?? new URL(payload.url, production).hash.slice(1));
      }
      await route.fulfill({
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': production.origin,
          'Access-Control-Allow-Methods': 'POST',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      });
    } else if (url.origin === production.origin && url.pathname.startsWith(production.pathname)) {
      const local = new URL(url.pathname.slice(production.pathname.length), baseURL);
      await route.fulfill({ response: await request.get(local.href, { maxRedirects: 0 }) });
    } else {
      await route.fulfill({ status: 204 });
    }
  });
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  const privacy = page.locator('details').filter({ hasText: 'Analytics and privacy' });
  const wideFlight = page.getByRole('button', { name: 'Very wide flight', exact: true });
  await page.goto(`${production.href}#/accuracy-explorer?section=analytics-privacy`);
  await expect(privacy.getByText('Analytics is off.')).toBeVisible();
  await wideFlight.click();
  expect(events).toEqual([]);

  await privacy.getByRole('button', { name: 'Allow analytics' }).click();
  await expect(privacy.getByText('Analytics is on.')).toBeVisible();
  await page.getByRole('button', { name: 'Very high flight', exact: true }).click();
  await wideFlight.click();
  await privacy.getByRole('button', { name: 'Allow analytics' }).click();
  await expect
    .poll(() => events)
    .toEqual(['/accuracy-explorer', 'accuracy_explorer_opened', 'accuracy_explorer_interaction']);

  await page.goto(`${production.href}#/simulator`);
  await expect.poll(() => events.slice(3)).toEqual(['/simulator', 'simulator_opened']);
  await page.goto(`${production.href}#/support`);
  await page.locator('a[href^="https://vibackar.se/"]').first().click();
  await page.locator('footer a[href^="https://youtube.com/"]').click();
  await expect
    .poll(() => events.slice(5))
    .toEqual(['/support', 'fundraising_clicked', 'youtube_clicked']);

  await page.goto(`${production.href}#/support?section=analytics-privacy`);
  await privacy.getByRole('button', { name: 'Turn off analytics' }).click();
  await expect(privacy.getByText('Analytics is off.')).toBeVisible();
  await page.reload();
  await expect(privacy.getByText('Analytics is off.')).toBeVisible();
  for (const path of navigationTargets) {
    await page.goto(`${production.href}#${path}`);
  }
  await page.goto(`${production.href}#/accuracy-explorer`);
  await wideFlight.click();
  expect(events).toHaveLength(8);
  expect(errors).toEqual([]);
});
