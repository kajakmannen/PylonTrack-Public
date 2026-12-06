import { expect, test } from '@playwright/test';

test('opens methodology from navigation and links to the existing Engineering Journey', async ({
  page,
  isMobile,
}) => {
  await page.goto('./#/');
  if (isMobile) await page.getByRole('button', { name: 'Open navigation menu' }).click();
  await page
    .getByRole('navigation', { name: isMobile ? 'Mobile' : 'Primary' })
    .getByRole('link', { name: 'Development Methodology' })
    .click();
  await expect(page).toHaveURL(/\/PylonTrack-Public\/#\/methodology$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Human-Led, AI-Assisted Engineering',
  );
  await expect(page).toHaveTitle('Human-Led, AI-Assisted Engineering · PylonTrack');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /human technical leadership/,
  );
  const roles = page.getByRole('region', { name: 'AI engineering roles' });
  await expect(roles.getByRole('heading', { name: 'AI Engineering Assistants' })).toBeVisible();
  await expect(roles.getByRole('heading', { name: 'AI Development Agents' })).toBeVisible();
  await expect(roles).toContainText('The project owner directs technical work');
  await page.getByRole('link', { name: 'Engineering Journey', exact: true }).first().click();
  await expect(page).toHaveURL(/#\/development\?section=engineering-journey$/);
  await expect(page.getByRole('heading', { name: 'Engineering Journey' })).toBeVisible();
});

test('renders traceable exact values and separates supplementary coverage', async ({
  page,
  isMobile,
}) => {
  await page.goto('./#/methodology');
  const output = page.getByRole('region', { name: 'Engineering output and development timeline' });
  const communication = page.getByRole('region', { name: 'Engineering communication analytics' });
  const inference = page.getByRole('region', { name: 'Recorded AI inference activity' });
  const electricity = page.getByRole('region', {
    name: 'Conditional AI inference electricity scenarios',
  });
  await expect(output).toContainText('Historical code snapshot · 4 December 2026');
  await expect(output).toContainText('56,655');
  await expect(communication).toContainText('61 of 201 scoped prompts');
  await expect(communication).toContainText('30.35%');
  const tokens = inference.getByRole('figure', {
    name: 'Recorded input and output tokens',
  });
  const bar = tokens.getByRole('button', { name: /^Recorded input tokens/ });
  if (isMobile) {
    await bar.tap();
  } else {
    await bar.focus();
    await page.keyboard.press('Enter');
  }
  await expect(tokens.getByRole('status')).toContainText('1,359,551,769 tokens');
  await tokens.getByText('Exact values', { exact: true }).click();
  await expect(
    tokens.getByRole('table').getByRole('row', { name: 'Recorded output tokens 10,758,986' }),
  ).toBeVisible();
  await expect(electricity).toContainText('29.6 kWh');
  await communication.getByLabel('Reporting period').selectOption('supplementary');
  await expect(communication).toContainText('5 December 2026 to 6 December 2026 inclusive');
  await expect(communication).toContainText('0 of 7 scoped prompts');
  await expect(inference).toContainText('1,178');
  await expect(
    inference
      .getByRole('figure', { name: 'Recorded model executions by period' })
      .getByRole('button', { name: 'Supplementary 1,178' }),
  ).toBeVisible();
  await expect(tokens).toContainText('5 December 2026 to 6 December 2026 inclusive');
  await inference.getByText('Token categories and visible-text estimates', { exact: true }).click();
  await expect(inference).toContainText('Engineering-assistant inference telemetry is unavailable');
  await expect(inference).toContainText(
    'The audit supplies no combined visible-text token estimate',
  );
  await expect(
    inference
      .getByRole('table', {
        name: 'Recorded development-agent inference · Supplementary',
      })
      .getByRole('row', { name: 'Recorded inference token total 191,334,660' }),
  ).toBeVisible();
  await expect(output).toContainText('Historical code snapshot · 4 December 2026');
});

test('calculator matches audited cases and resets hypothetical edits locally', async ({ page }) => {
  await page.goto('./#/methodology');
  const calculator = page.getByRole('region', { name: 'Electricity scenario calculator' });
  const result = calculator.getByTestId('facility-result');
  await expect(result).toHaveText('7.6 kWh');
  await calculator.getByLabel('Benchmark scenario').selectOption('high');
  await expect(result).toHaveText('32.4 kWh');
  await calculator.getByLabel('Reporting period').selectOption('supplementary');
  await expect(result).toHaveText('1.7 kWh');
  await calculator.getByRole('radio', { name: 'Hypothetical inputs' }).check();
  await expect(result).toHaveText('1.7 kWh');
  const uncached = calculator.getByRole('textbox', { name: 'Uncached input tokens' });
  await uncached.fill('-1');
  await expect(uncached).toHaveAttribute('aria-invalid', 'true');
  await expect(result).toHaveCount(0);
  await uncached.fill('');
  await expect(calculator).toContainText('Enter a valid value in each field');
  await uncached.fill('0');
  await calculator.getByRole('textbox', { name: 'Cached input tokens', exact: true }).fill('0');
  await calculator.getByRole('textbox', { name: 'Output tokens', exact: true }).fill('0');
  await expect(result).toHaveText('0.0 kWh');
  await calculator.getByRole('button', { name: 'Reset calculator' }).click();
  await expect(calculator.getByRole('radio', { name: 'Approved project data' })).toBeChecked();
  await expect(calculator.getByLabel('Reporting period')).toHaveValue('project_to_date');
  await expect(calculator.getByLabel('Benchmark scenario')).toHaveValue('central_proxy');
  await expect(result).toHaveText('7.6 kWh');
});
