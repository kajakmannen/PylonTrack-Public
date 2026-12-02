import { RotateCcw } from 'lucide-react';
import { flightPresets, type Flight, type Receivers } from '../../accuracy/model';

interface SliderSpec<Key extends string> {
  key: Key;
  label: string;
  min: number;
  max: number;
  unit: string;
  step?: number;
  hint?: string;
}

const flightSliders: readonly SliderSpec<keyof Flight>[] = [
  {
    key: 'distanceM',
    label: 'Distance along judging plane',
    min: 0,
    max: 150,
    unit: 'm',
    hint: 'Distance from the pylon to the crossing, measured along the judging line.',
  },
  { key: 'altitudeM', label: 'Altitude above receivers', min: 5, max: 150, unit: 'm' },
  { key: 'speedKmh', label: 'Aircraft speed', min: 100, max: 450, unit: 'km/h' },
  {
    key: 'pitchDeg',
    label: 'Climb / dive angle',
    min: -85,
    max: 85,
    unit: '°',
    hint: 'Negative angles are dives. Positive angles are climbs.',
  },
  {
    key: 'crossingDeg',
    label: 'Horizontal crossing angle',
    min: 0,
    max: 85,
    unit: '°',
    hint: '0° is straight across. Larger angles are closer to parallel.',
  },
];

const receiverSliders: readonly SliderSpec<keyof Receivers>[] = [
  { key: 'separationM', label: 'Receiver separation', min: 2, max: 30, unit: 'm' },
  { key: 'rmsErrorNs', label: 'Assumed TDoA RMS error', min: 0.05, max: 2, step: 0.01, unit: 'ns' },
];

export const systemAssumptions =
  'The 10 m receiver separation and 0.20 ns timing error are illustrative assumptions. Production specifications are unconfirmed.';

function ParameterSlider({
  spec,
  value,
  onChange,
}: {
  spec: SliderSpec<string>;
  value: number;
  onChange: (value: number) => void;
}) {
  const { key, label, min, max, unit, step = 1, hint } = spec;
  const id = `accuracy-${key}`;
  const number = step === 1 ? String(value) : value.toFixed(2);
  const sign = min < 0 && value > 0 ? '+' : '';
  const readout = `${sign}${number.replace('-', '−')}${unit === '°' ? '' : ' '}${unit}`;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <label htmlFor={id} title={hint}>
          {label}
        </label>
        <span className="shrink-0 font-semibold text-signal-cyan tabular-nums" aria-hidden="true">
          {readout}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        title={hint}
        aria-valuetext={readout}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => {
          onChange(event.currentTarget.valueAsNumber);
        }}
        onKeyDown={(event) => {
          if (event.key !== 'PageUp' && event.key !== 'PageDown') return;
          event.preventDefault();
          const page = step === 1 ? 5 : 0.1;
          const next = value + (event.key === 'PageUp' ? page : -page);
          onChange(Math.min(max, Math.max(min, Number(next.toFixed(2)))));
        }}
        className="block h-6 w-full cursor-pointer accent-signal-cyan"
      />
      {hint && (
        <span id={`${id}-hint`} className="sr-only">
          {hint}
        </span>
      )}
    </div>
  );
}

interface FlightControlsProps {
  flight: Flight;
  receivers: Receivers;
  scenarioName: string;
  onFlightChange: (flight: Flight) => void;
  onReceiversChange: (receivers: Receivers) => void;
  onReset: () => void;
}

export function FlightControls({
  flight,
  receivers,
  scenarioName,
  onFlightChange,
  onReceiversChange,
  onReset,
}: FlightControlsProps) {
  return (
    <section
      aria-labelledby="flight-conditions"
      className="min-w-0 rounded-panel border border-graphite-600 bg-graphite-850 p-3.5"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id="flight-conditions" className="font-display text-xl font-bold">
          Flight conditions
        </h2>
        <button
          type="button"
          title="Restore normal flight and both advanced defaults."
          onClick={onReset}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-graphite-600 bg-graphite-800 px-2.5 text-xs font-semibold hover:border-signal-cyan hover:text-signal-cyan"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" /> Reset
        </button>
      </div>
      <h3 className="mb-2 text-sm font-bold">Flight scenarios</h3>
      <div className="grid grid-cols-2 gap-1.5">
        {Object.entries(flightPresets).map(([name, preset], index) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === scenarioName}
            onClick={() => {
              onFlightChange(preset);
            }}
            className={`min-h-9 rounded-md border border-graphite-600 bg-graphite-800 px-2 py-1.5 text-xs font-semibold hover:border-signal-cyan aria-pressed:border-signal-cyan aria-pressed:bg-signal-cyan/10 aria-pressed:text-signal-cyan ${index === 0 || index >= 5 ? 'col-span-2' : ''}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-2 border-t border-graphite-700 pt-3">
        <h3 className="text-sm font-bold">Flight parameters</h3>
        {flightSliders.map((spec) => (
          <ParameterSlider
            key={spec.key}
            spec={spec}
            value={flight[spec.key]}
            onChange={(value) => {
              onFlightChange({ ...flight, [spec.key]: value });
            }}
          />
        ))}
      </div>
      <details className="mt-2 border-t border-graphite-700 pt-3">
        <summary className="cursor-pointer rounded-md border border-graphite-600 bg-graphite-800 px-3 py-2 text-sm font-semibold hover:border-signal-cyan">
          Advanced system settings
        </summary>
        <div className="mt-3 space-y-2">
          {receiverSliders.map((spec) => (
            <ParameterSlider
              key={spec.key}
              spec={spec}
              value={receivers[spec.key]}
              onChange={(value) => {
                onReceiversChange({ ...receivers, [spec.key]: value });
              }}
            />
          ))}
          <p className="text-xs leading-relaxed text-graphite-300">{systemAssumptions}</p>
        </div>
      </details>
    </section>
  );
}
