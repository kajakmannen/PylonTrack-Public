import { formatLapTime, formatPenalty } from '../../simulator/format';
import { statusLabel } from '../../simulator/results';
import type { SignalState } from '../../simulator/race';
import { LapTime } from './LapTime';
import { LaneDot } from './LaneDot';
import type { TimingRow } from './TimingTable';

interface AircraftCardProps {
  label: string;
  gridPosition: number;
  waitingForStart: boolean;
  signals: SignalState;
  timing: TimingRow['timing'];
  totalLaps: number;
}

const STATUS_CLASS: Record<TimingRow['timing']['status'], string> = {
  ready: 'text-status-planned',
  racing: 'text-status-progress',
  finished: 'text-status-complete',
  dq: 'text-status-blocked',
};

const LABEL_CLASS = 'text-[10px] uppercase tracking-wider text-graphite-400';

/**
 * One integrated card per aircraft: the pilot signal box (round TURN lamp above a horizontal
 * CUT bar) beside the live timing figures. The round lamp blinks after a double cut until the
 * race is reset. Under reduced motion it stays lit and the DOUBLE CUT text carries the indication.
 */
export function AircraftCard({
  label,
  gridPosition,
  waitingForStart,
  signals,
  timing,
  totalLaps,
}: AircraftCardProps) {
  const roundClass =
    signals.round === 'off'
      ? 'border-graphite-600 bg-graphite-900'
      : 'border-status-complete bg-status-complete shadow-[0_0_24px_rgb(34_211_238/0.55)]';
  const blinking = signals.round === 'blink';
  const completed = timing.completedLaps;

  return (
    <section
      aria-label={`${label} signal lights`}
      data-aircraft-card={label}
      className="rounded-md border border-graphite-700 bg-graphite-900/80 p-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-graphite-50">
          <LaneDot gridPosition={gridPosition} className="size-6" />
          {label}
        </h2>
        <span className={`text-xs font-semibold ${STATUS_CLASS[timing.status]}`}>
          {waitingForStart ? 'Waiting for start' : statusLabel(timing)}
        </span>
      </div>

      <div className="mt-2 flex items-start gap-4">
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <span
            data-lamp="turn"
            data-state={signals.round}
            aria-hidden="true"
            className={`size-12 rounded-full border-2 ${roundClass} ${
              blinking ? 'motion-safe:animate-lamp-flash' : ''
            }`}
          />
          <span
            data-lamp="cut"
            data-lit={signals.bar ? 'true' : 'false'}
            aria-hidden="true"
            className={`h-2.5 w-12 rounded-sm border ${
              signals.bar
                ? 'border-status-experimental bg-status-experimental'
                : 'border-graphite-600 bg-graphite-900'
            }`}
          />
        </div>

        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-xs text-graphite-100">
          <div>
            <dt className={LABEL_CLASS}>Completed laps</dt>
            <dd>{`${String(completed)}/${String(totalLaps)}`}</dd>
          </div>
          <div>
            <dt className={LABEL_CLASS}>Cuts</dt>
            <dd>{String(timing.cutCount)}</dd>
          </div>
          <div>
            <dt className={LABEL_CLASS}>Current lap</dt>
            <dd>{formatLapTime(timing.currentLapMs)}</dd>
          </div>
          <div>
            <dt className={LABEL_CLASS}>Last lap</dt>
            <dd>
              <LapTime lap={timing.lapHistory.at(-1)} />
            </dd>
          </div>
          <div>
            <dt className={LABEL_CLASS}>Best clean lap</dt>
            <dd>{formatLapTime(timing.bestCleanLapMs)}</dd>
          </div>
          <div>
            <dt className={LABEL_CLASS}>Penalty</dt>
            <dd>{formatPenalty(timing.penaltyMs)}</dd>
          </div>
        </dl>
      </div>

      <p className="mt-2 border-t border-graphite-800 pt-1.5 text-[11px] text-graphite-300">
        <span className="font-mono font-semibold tracking-wider text-graphite-100">TURN</span>{' '}
        {signals.round === 'off' ? 'Before P1 judging plane' : 'Beyond P1 judging plane'}
        {' · '}
        <span className="font-mono font-semibold tracking-wider text-graphite-100">CUT</span>{' '}
        {signals.bar ? 'Cut registered' : 'No cut'}
      </p>
      {signals.dq ? (
        <p className="mt-1 text-[11px] text-status-blocked">
          <span className="font-mono font-semibold tracking-wider">DOUBLE CUT</span>
          {' · Disqualified until race reset'}
        </p>
      ) : null}
      <span className="sr-only">
        {`TURN lamp ${signals.round}, CUT bar ${signals.bar ? 'lit' : 'off'}${
          signals.dq ? ', DOUBLE CUT' : ''
        }`}
      </span>
    </section>
  );
}
