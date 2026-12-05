import { render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { PilotReceipt } from '../src/components/simulator/PilotReceipt';
import { buildAircraftRace } from '../src/simulator/race';
import { buildResults, buildResultsCsv } from '../src/simulator/results';
import { createScenario } from '../src/simulator/scenarios';

it('prints a terminal CUT 2 when both cuts interrupt the same lap', () => {
  const [training] = createScenario('training', 'clean').aircraft;
  if (!training) throw new Error('missing training aircraft');
  const spec = {
    ...training.spec,
    cuts: [
      { lap: 3, pylon: 2 },
      { lap: 3, pylon: 3 },
    ] as const,
  };
  const race = buildAircraftRace(spec);
  const [result] = buildResults([{ spec, course: race.course, race }], race.terminalMs, {
    round: 1,
    heat: 3,
  });
  if (!result) throw new Error('missing training result');
  expect(result).toMatchObject({
    completedLaps: 2,
    terminalCutLap: 3,
    finalTimeMs: null,
    status: 'dq',
  });
  render(
    <PilotReceipt
      result={result}
      modeLabel="Single-aircraft training"
      scenarioLabel="Clean race"
      printedAt="2026-12-05T12:00:00Z"
    />,
  );
  const rows = screen.getByRole('table').querySelectorAll('[data-receipt-lap]');
  expect(rows).toHaveLength(3);
  const terminal = within(screen.getByRole('row', { name: /03 CUT 2/ }));
  expect(terminal.getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['CUT 2', '—']);
  expect(screen.getByText('DQ – DOUBLE CUT')).toBeVisible();
  expect(screen.getByText('SIMULATED RESULT')).toBeVisible();
  const header = within(screen.getByRole('article'));
  expect(header.getByText('Round 1')).toBeVisible();
  expect(header.getByText('Heat 3')).toBeVisible();
  expect(header.getByText('Lane 1')).toBeVisible();
  expect(header.getByText('Training aircraft – RED')).toBeVisible();
  expect(screen.getByText('START 0.00 s')).toBeVisible();
  const firstLap = result.lapHistory[0];
  if (!firstLap?.p1Passage) throw new Error('missing first-lap P1 crossings');
  expect(screen.getByText(`P1 in ${(firstLap.p1Passage.entryMs / 1000).toFixed(3)}`)).toBeVisible();
  expect(screen.getByText(`P1 out ${(firstLap.p1Passage.exitMs / 1000).toFixed(3)}`)).toBeVisible();
  expect(screen.getByText(`Elapsed ${(firstLap.elapsedMs / 1000).toFixed(3)} s`)).toBeVisible();
  for (const cut of result.cutEvents) {
    expect(
      screen.getByText(
        `P${String(cut.pylon)} CUT ${String(cut.cutNumber)} @ ${(cut.timeMs / 1000).toFixed(3)} s`,
      ),
    ).toBeVisible();
  }
  expect(screen.getByRole('img', { name: 'PT Orbital' })).toHaveAttribute(
    'src',
    '/branding/pylontrack-logo-black.png',
  );
  const [csvHeader = '', row = ''] = buildResultsCsv([result], result.totalLaps).split('\r\n');
  const values = new Map(csvHeader.split(',').map((column, i) => [column, row.split(',')[i]]));
  expect(values.get('terminal_cut_lap')).toBe('3');
  expect(values.get('lap_3_ms')).toBe('');
  expect(values.get('lap_3_cut_count')).toBe('');
  expect(values.get('lap_3_p1_reaction_s')).toBe('');
  expect(values.get('final_time_ms')).toBe('');
  expect(values.get('round_number')).toBe('1');
  expect(values.get('heat_number')).toBe('3');
  expect(values.get('lane_colour')).toBe('RED');
});
