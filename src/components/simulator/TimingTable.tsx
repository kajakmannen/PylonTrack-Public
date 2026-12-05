import type { AircraftTiming } from '../../simulator/race';
import {
  formatLapTime,
  formatP1ReactionTime,
  formatPenalty,
  formatRaceClock,
} from '../../simulator/format';
import { statusLabel } from '../../simulator/results';
import { LapTime } from './LapTime';
import { LaneDot } from './LaneDot';

export interface TimingRow {
  id: string;
  label: string;
  gridPosition: number;
  waitingForStart: boolean;
  timing: AircraftTiming;
}

interface TimingTableProps {
  rows: TimingRow[];
  totalLaps: number;
}

const STATUS_CLASS: Record<AircraftTiming['status'], string> = {
  ready: 'text-status-planned',
  racing: 'text-status-progress',
  finished: 'text-status-complete',
  dq: 'text-status-blocked',
};

/**
 * Live timing for the aircraft in view. The summary table updates every frame, and the lap
 * matrix shows each completed lap with the aircraft's best clean lap highlighted.
 */
export function TimingTable({ rows, totalLaps }: TimingTableProps) {
  const laps = Array.from({ length: totalLaps }, (_, index) => index + 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="overflow-x-auto" role="region" aria-label="Live timing table" tabIndex={0}>
        <table className="w-full min-w-[46rem] border-collapse text-left text-xs">
          <caption className="sr-only">Live timing for the simulated heat</caption>
          <thead>
            <tr className="border-b border-graphite-700 font-mono uppercase tracking-wider text-graphite-300">
              <th scope="col" className="py-2 pr-3">
                Aircraft
              </th>
              <th scope="col" className="py-2 pr-3">
                Lap
              </th>
              <th scope="col" className="py-2 pr-3">
                Current lap
              </th>
              <th scope="col" className="py-2 pr-3">
                Last
              </th>
              <th scope="col" className="py-2 pr-3">
                Best clean lap
              </th>
              <th scope="col" className="py-2 pr-3">
                Average
              </th>
              <th
                scope="col"
                className="py-2 pr-3 whitespace-nowrap"
                aria-label="Average P1 Reaction Time in seconds"
              >
                Avg P1 (s)
              </th>
              <th scope="col" className="py-2 pr-3">
                Elapsed
              </th>
              <th scope="col" className="py-2 pr-3">
                Cuts
              </th>
              <th scope="col" className="py-2 pr-3">
                Raw
              </th>
              <th scope="col" className="py-2 pr-3">
                Penalty
              </th>
              <th scope="col" className="py-2 pr-3">
                Final
              </th>
              <th scope="col" className="py-2">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="font-mono text-graphite-100">
            {rows.map(({ id, label, gridPosition, waitingForStart, timing }) => (
              <tr key={id} data-aircraft={id} className="border-b border-graphite-800">
                <th scope="row" className="py-2 pr-3 font-sans font-semibold">
                  <LaneDot gridPosition={gridPosition} className="mr-1.5 size-2" />
                  {label}
                </th>
                <td className="py-2 pr-3">
                  {timing.status === 'finished' || timing.status === 'dq'
                    ? `${String(timing.completedLaps)}/${String(totalLaps)}`
                    : `${String(timing.currentLap)}/${String(totalLaps)}`}
                </td>
                <td className="py-2 pr-3">{formatLapTime(timing.currentLapMs)}</td>
                <td className="py-2 pr-3">
                  <LapTime lap={timing.lapHistory.at(-1)} />
                </td>
                <td className="py-2 pr-3">{formatLapTime(timing.bestCleanLapMs)}</td>
                <td className="py-2 pr-3">{formatLapTime(timing.averageLapMs)}</td>
                <td className="py-2 pr-3">{formatP1ReactionTime(timing.averageP1ReactionMs)}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.elapsedMs)}</td>
                <td className="py-2 pr-3">{timing.cutCount}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.rawMs)}</td>
                <td className="py-2 pr-3">{formatPenalty(timing.penaltyMs)}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.finalMs)}</td>
                <td className={`py-2 font-sans font-semibold ${STATUS_CLASS[timing.status]}`}>
                  {waitingForStart ? 'Waiting for start' : statusLabel(timing)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <div
          className="overflow-x-auto"
          role="region"
          aria-label="Completed lap times"
          aria-describedby="p1-reaction-description"
          tabIndex={0}
        >
          <table className="w-full min-w-[32rem] border-collapse text-left text-xs">
            <caption className="mb-2 text-left font-mono text-[11px] uppercase tracking-widest text-graphite-300">
              Completed laps · best clean lap in green
            </caption>
            <thead>
              <tr className="border-b border-graphite-700 font-mono uppercase tracking-wider text-graphite-300">
                <th scope="col" className="py-2 pr-3">
                  Aircraft
                </th>
                {laps.map((lap) => (
                  <th scope="col" key={lap} className="py-2 pr-3">
                    L{lap}
                  </th>
                ))}
              </tr>
            </thead>
            {rows.map(({ id, label, gridPosition, timing }) => (
              <tbody key={id} className="border-b border-graphite-800 font-mono text-graphite-100">
                <tr>
                  <th scope="row" className="py-2 pr-3 font-sans font-semibold">
                    <LaneDot gridPosition={gridPosition} className="mr-1.5 size-2" />
                    {label}
                  </th>
                  {laps.map((lap) => {
                    const completedLap = timing.lapHistory[lap - 1];
                    const isBest =
                      completedLap?.cutCount === 0 && completedLap.timeMs === timing.bestCleanLapMs;
                    return (
                      <td
                        key={lap}
                        data-best-lap={isBest ? 'true' : undefined}
                        className={`py-2 pr-3 ${isBest ? 'font-semibold text-status-complete' : ''}`}
                      >
                        <LapTime lap={completedLap} />
                      </td>
                    );
                  })}
                </tr>
                <tr aria-label={`${label} P1 Reaction Time`} className="text-graphite-300">
                  <th
                    scope="row"
                    className="pt-0.5 pr-3 pb-2 font-sans font-medium whitespace-nowrap"
                  >
                    P1 reaction (s)
                  </th>
                  {laps.map((lap) => (
                    <td key={lap} className="pt-0.5 pr-3 pb-2">
                      {formatP1ReactionTime(timing.lapHistory[lap - 1]?.p1ReactionMs ?? null)}
                    </td>
                  ))}
                </tr>
              </tbody>
            ))}
          </table>
        </div>
        <p id="p1-reaction-description" className="mt-2 text-xs text-graphite-300">
          P1 Reaction Time is the time the aircraft spends beyond the P1 judging plane.
        </p>
      </div>
    </div>
  );
}
