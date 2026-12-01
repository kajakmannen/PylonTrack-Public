import type { AircraftTiming } from '../../simulator/race';
import { formatLapTime, formatPenalty, formatRaceClock } from '../../simulator/format';
import { statusLabel } from '../../simulator/results';

export interface TimingRow {
  id: string;
  label: string;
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
 * matrix shows each completed lap with the aircraft's best lap highlighted.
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
                Best
              </th>
              <th scope="col" className="py-2 pr-3">
                Average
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
            {rows.map(({ id, label, timing }) => (
              <tr key={id} data-aircraft={id} className="border-b border-graphite-800">
                <th scope="row" className="py-2 pr-3 font-sans font-semibold">
                  {label}
                </th>
                <td className="py-2 pr-3">
                  {timing.status === 'finished' || timing.status === 'dq'
                    ? `${String(timing.completedLaps)}/${String(totalLaps)}`
                    : `${String(timing.currentLap)}/${String(totalLaps)}`}
                </td>
                <td className="py-2 pr-3">{formatLapTime(timing.currentLapMs)}</td>
                <td className="py-2 pr-3">{formatLapTime(timing.lastLapMs)}</td>
                <td className="py-2 pr-3">{formatLapTime(timing.bestLapMs)}</td>
                <td className="py-2 pr-3">{formatLapTime(timing.averageLapMs)}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.elapsedMs)}</td>
                <td className="py-2 pr-3">{timing.cutCount}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.rawMs)}</td>
                <td className="py-2 pr-3">{formatPenalty(timing.penaltyMs)}</td>
                <td className="py-2 pr-3">{formatRaceClock(timing.finalMs)}</td>
                <td className={`py-2 font-sans font-semibold ${STATUS_CLASS[timing.status]}`}>
                  {statusLabel({ status: timing.status, cutCount: timing.cutCount })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="overflow-x-auto" role="region" aria-label="Completed lap times" tabIndex={0}>
        <table className="w-full min-w-[32rem] border-collapse text-left text-xs">
          <caption className="mb-2 text-left font-mono text-[11px] uppercase tracking-widest text-graphite-300">
            Completed lap times · best lap highlighted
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
          <tbody className="font-mono text-graphite-100">
            {rows.map(({ id, label, timing }) => (
              <tr key={id} className="border-b border-graphite-800">
                <th scope="row" className="py-2 pr-3 font-sans font-semibold">
                  {label}
                </th>
                {laps.map((lap) => {
                  const lapMs = timing.lapTimesMs[lap - 1] ?? null;
                  const isBest = lapMs !== null && lapMs === timing.bestLapMs;
                  return (
                    <td
                      key={lap}
                      data-best-lap={isBest ? 'true' : undefined}
                      className={`py-2 pr-3 ${isBest ? 'font-semibold text-status-complete' : ''}`}
                    >
                      {lapMs === null ? '—' : formatLapTime(lapMs)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
