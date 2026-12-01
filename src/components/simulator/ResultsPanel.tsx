import type { AircraftResult } from '../../simulator/results';
import { SIMULATION_DISCLAIMER, statusLabel, winnerOf } from '../../simulator/results';
import { formatLapTime, formatPenalty, formatRaceClock } from '../../simulator/format';
import { Button } from '../ui/Button';

export type PrintDocument =
  | { kind: 'slip'; result: AircraftResult; laps: number }
  | { kind: 'heat'; results: AircraftResult[]; laps: number; scenarioLabel: string };

interface ResultsPanelProps {
  results: AircraftResult[];
  laps: number;
  onPrintSlip: (result: AircraftResult) => void;
  onPrintHeat: () => void;
  onExportCsv: () => void;
}

function finalCell(result: AircraftResult): string {
  return result.finalTimeMs === null ? '—' : formatRaceClock(result.finalTimeMs);
}

function winnerText(results: AircraftResult[]): string {
  const winner = winnerOf(results);
  return winner ? `Demonstration winner: ${winner.label}` : 'No valid winner';
}

export function ResultsPanel({
  results,
  laps,
  onPrintSlip,
  onPrintHeat,
  onExportCsv,
}: ResultsPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      <p className="text-sm text-graphite-100" data-testid="winner-line">
        {winnerText(results)}
      </p>
      <div className="overflow-x-auto" role="region" aria-label="Heat results table" tabIndex={0}>
        <table className="w-full min-w-[52rem] border-collapse text-left text-xs">
          <caption className="sr-only">Heat results</caption>
          <thead>
            <tr className="border-b border-graphite-700 font-mono uppercase tracking-wider text-graphite-300">
              <th scope="col" className="py-2 pr-3">
                Rank
              </th>
              <th scope="col" className="py-2 pr-3">
                Aircraft
              </th>
              <th scope="col" className="py-2 pr-3">
                Grid
              </th>
              <th scope="col" className="py-2 pr-3">
                Laps
              </th>
              <th scope="col" className="py-2 pr-3">
                Best lap
              </th>
              <th scope="col" className="py-2 pr-3">
                Raw time
              </th>
              <th scope="col" className="py-2 pr-3">
                Cuts
              </th>
              <th scope="col" className="py-2 pr-3">
                Penalty
              </th>
              <th scope="col" className="py-2 pr-3">
                Final time
              </th>
              <th scope="col" className="py-2 pr-3">
                Status
              </th>
              <th scope="col" className="py-2">
                Slip
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-graphite-100">
            {results.map((result) => (
              <tr key={result.id} className="border-b border-graphite-800">
                <td className="py-2 pr-3">{result.rank ?? '—'}</td>
                <th scope="row" className="py-2 pr-3 font-sans font-semibold">
                  {result.label}
                </th>
                <td className="py-2 pr-3">{result.gridPosition}</td>
                <td className="py-2 pr-3">{`${String(result.completedLaps)}/${String(laps)}`}</td>
                <td className="py-2 pr-3">{formatLapTime(result.bestLapMs)}</td>
                <td className="py-2 pr-3">{formatRaceClock(result.rawRaceTimeMs)}</td>
                <td className="py-2 pr-3">{result.cutCount}</td>
                <td className="py-2 pr-3">{formatPenalty(result.penaltyMs)}</td>
                <td className="py-2 pr-3">{finalCell(result)}</td>
                <td className="py-2 pr-3 font-sans">{statusLabel(result)}</td>
                <td className="py-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      onPrintSlip(result);
                    }}
                    ariaLabel={`Print time slip for ${result.label}`}
                  >
                    Slip
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={onPrintHeat}>
          Print heat results
        </Button>
        <Button variant="secondary" onClick={onExportCsv}>
          Export CSV
        </Button>
      </div>
      <p className="text-xs text-graphite-300">{SIMULATION_DISCLAIMER}</p>
    </div>
  );
}

function SlipBody({ result, laps }: { result: AircraftResult; laps: number }) {
  return (
    <section className="print-slip border border-black p-4">
      <h2 className="text-lg font-bold">PylonTrack demonstration time slip</h2>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <dt>Aircraft</dt>
        <dd>{result.label}</dd>
        <dt>Grid position</dt>
        <dd>{result.gridPosition}</dd>
        <dt>Completed laps</dt>
        <dd>{`${String(result.completedLaps)}/${String(laps)}`}</dd>
        <dt>Best lap</dt>
        <dd>{formatLapTime(result.bestLapMs)}</dd>
        <dt>Raw race time</dt>
        <dd>{formatRaceClock(result.rawRaceTimeMs)}</dd>
        <dt>Cuts</dt>
        <dd>{result.cutCount}</dd>
        <dt>Demonstration penalty</dt>
        <dd>
          {result.penaltyMs !== null && result.penaltyMs > 0
            ? formatPenalty(result.penaltyMs)
            : 'None'}
        </dd>
        <dt>Final time</dt>
        <dd>{finalCell(result)}</dd>
        <dt>Status</dt>
        <dd>{statusLabel(result)}</dd>
      </dl>
    </section>
  );
}

/** Print-only layout, rendered into the page only while printing. */
export function PrintSheet({ document }: { document: PrintDocument }) {
  if (document.kind === 'slip') {
    return (
      <div id="print-sheet" className="print-sheet bg-white p-8 text-black">
        <p className="mb-4 text-xs font-bold tracking-widest">
          PYLONTRACK · CONCEPTUAL DEMONSTRATION
        </p>
        <SlipBody result={document.result} laps={document.laps} />
        <p className="mt-6 text-xs">{SIMULATION_DISCLAIMER}</p>
      </div>
    );
  }

  return (
    <div id="print-sheet" className="print-sheet bg-white p-8 text-black">
      <p className="mb-2 text-xs font-bold tracking-widest">
        PYLONTRACK · CONCEPTUAL DEMONSTRATION
      </p>
      <h2 className="text-xl font-bold">Full heat results · {document.scenarioLabel}</h2>
      <p className="mb-4 text-sm">{winnerText(document.results)}</p>
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-black">
            <th className="py-1 pr-2">Rank</th>
            <th className="py-1 pr-2">Aircraft</th>
            <th className="py-1 pr-2">Laps</th>
            <th className="py-1 pr-2">Best lap</th>
            <th className="py-1 pr-2">Raw</th>
            <th className="py-1 pr-2">Penalty</th>
            <th className="py-1 pr-2">Final</th>
            <th className="py-1">Status</th>
          </tr>
        </thead>
        <tbody>
          {document.results.map((result) => (
            <tr key={result.id} className="border-b border-neutral-400">
              <td className="py-1 pr-2">{result.rank ?? '—'}</td>
              <td className="py-1 pr-2">{result.label}</td>
              <td className="py-1 pr-2">{`${String(result.completedLaps)}/${String(document.laps)}`}</td>
              <td className="py-1 pr-2">{formatLapTime(result.bestLapMs)}</td>
              <td className="py-1 pr-2">{formatRaceClock(result.rawRaceTimeMs)}</td>
              <td className="py-1 pr-2">{formatPenalty(result.penaltyMs)}</td>
              <td className="py-1 pr-2">{finalCell(result)}</td>
              <td className="py-1">{statusLabel(result)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-6 text-xs">{SIMULATION_DISCLAIMER}</p>
    </div>
  );
}
