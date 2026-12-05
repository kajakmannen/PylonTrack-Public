import { Fragment } from 'react';
import { version } from '../../../package.json';
import { formatP1ReactionTime, formatSeconds } from '../../simulator/format';
import { laneColour } from '../../simulator/lanes';
import type { CutEvent } from '../../simulator/race';
import { statusLabel, type AircraftResult } from '../../simulator/results';
import { OrbitalMark } from '../ui/OrbitalMark';

interface PilotReceiptProps {
  result: AircraftResult;
  modeLabel: string;
  scenarioLabel: string;
  printedAt: string;
}

const printDate = new Intl.DateTimeFormat('en-GB', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  timeZoneName: 'short',
});

function CutTimes({ cuts }: { cuts: readonly CutEvent[] }) {
  return cuts.map((cut) => (
    <span key={cut.cutNumber} className="font-bold whitespace-nowrap">
      P{cut.pylon} CUT {cut.cutNumber} @ {formatSeconds(cut.timeMs)} s
    </span>
  ));
}

export function PilotReceipt({ result, modeLabel, scenarioLabel, printedAt }: PilotReceiptProps) {
  const isDq = result.status === 'dq';
  const colour = laneColour(result.gridPosition);

  return (
    <article id="print-sheet" className="pilot-receipt">
      <header>
        <div className="text-center">
          <OrbitalMark variant="black" alt="PT Orbital" className="mx-auto w-[30mm]" />
          <h2 className="text-[12pt] font-bold">PylonTrack Race Result</h2>
          <p>
            {modeLabel} · {scenarioLabel}
          </p>
          <p>
            Printed <time dateTime={printedAt}>{printDate.format(new Date(printedAt))}</time>
          </p>
        </div>
        <div className="receipt-details">
          <p className="col-span-full flex flex-wrap justify-between gap-x-2 font-bold">
            <span className="whitespace-nowrap">Round {result.heatIdentification.round}</span>
            <span className="whitespace-nowrap">Heat {result.heatIdentification.heat}</span>
            <span className="whitespace-nowrap">Lane {result.gridPosition}</span>
          </p>
          <dl className="col-span-full flex justify-between gap-x-2">
            <dt>Aircraft</dt>
            <dd>{colour ? `${result.label} – ${colour.label}` : result.label}</dd>
          </dl>
        </div>
      </header>

      <p className="mt-[2mm] font-mono font-bold">START 0.00 s</p>
      <table className="receipt-laps font-mono">
        <caption className="sr-only">Lap history and P1 Reaction Time</caption>
        <thead>
          <tr>
            <th scope="col">LAP</th>
            <th scope="col">TIME (s)</th>
            <th scope="col">P1 (s)</th>
          </tr>
        </thead>
        <tbody>
          {result.lapHistory.map((lap) => (
            <Fragment key={lap.lap}>
              <tr data-receipt-lap>
                <th scope="row">{String(lap.lap).padStart(2, '0')}</th>
                <td className={lap.cutCount > 0 ? 'font-bold' : undefined}>
                  <span className="receipt-lap-time">
                    <span>{formatSeconds(lap.timeMs)}</span>
                    {lap.cutCount > 0 ? <span>{' CUT'}</span> : null}
                  </span>
                </td>
                <td>{formatP1ReactionTime(lap.p1ReactionMs)}</td>
              </tr>
              <tr className="receipt-lap-detail">
                <td colSpan={3}>
                  <div className="flex flex-wrap justify-between gap-x-[1.5mm]">
                    <span>P1 in {formatSeconds(lap.p1Passage?.entryMs ?? null)}</span>
                    <span>P1 out {formatSeconds(lap.p1Passage?.exitMs ?? null)}</span>
                    <span>Elapsed {formatSeconds(lap.elapsedMs)} s</span>
                    <CutTimes cuts={result.cutEvents.filter((cut) => cut.lap === lap.lap)} />
                  </div>
                </td>
              </tr>
            </Fragment>
          ))}
          {result.terminalCutLap !== null ? (
            <>
              <tr className="font-bold" data-receipt-lap>
                <th scope="row">{String(result.terminalCutLap).padStart(2, '0')}</th>
                <td>
                  <span className="receipt-lap-time">
                    <span>CUT 2</span>
                  </span>
                </td>
                <td>—</td>
              </tr>
              <tr className="receipt-lap-detail">
                <td colSpan={3}>
                  <div className="flex flex-wrap gap-x-[1.5mm]">
                    <CutTimes
                      cuts={result.cutEvents.filter((cut) => cut.lap === result.terminalCutLap)}
                    />
                  </div>
                </td>
              </tr>
            </>
          ) : null}
        </tbody>
      </table>

      <dl className="receipt-details">
        <dt>Completed laps</dt>
        <dd>
          {result.completedLaps}/{result.totalLaps}
        </dd>
        <dt>Total cuts</dt>
        <dd>{result.cutCount}</dd>
        <dt>Best clean lap (s)</dt>
        <dd>{formatSeconds(result.bestCleanLapMs)}</dd>
        <dt>Average lap (s)</dt>
        <dd>{formatSeconds(result.averageLapMs)}</dd>
        <dt>Average P1 reaction (s)</dt>
        <dd>{formatP1ReactionTime(result.averageP1ReactionMs)}</dd>
        <dt>Raw race time (s)</dt>
        <dd>{formatSeconds(result.rawRaceTimeMs)}</dd>
        <dt>Applied penalty (s)</dt>
        <dd>{formatSeconds(result.penaltyMs)}</dd>
        <dt className="font-bold">Final adjusted time (s)</dt>
        <dd className="font-bold">{formatSeconds(result.finalTimeMs)}</dd>
      </dl>

      <p className={`mt-[2mm] text-center font-bold ${isDq ? 'text-[12pt]' : 'text-[10pt]'}`}>
        {isDq ? 'DQ – DOUBLE CUT' : statusLabel(result)}
      </p>
      {result.status === 'finished' ? (
        <p className="text-center font-mono">FINISH {formatSeconds(result.elapsedMs)} s</p>
      ) : null}
      <footer className="mt-[2mm] border-t border-black pt-[1.5mm] text-center">
        <strong>SIMULATED RESULT</strong>
        <p>PylonTrack website v{version}</p>
      </footer>
    </article>
  );
}
