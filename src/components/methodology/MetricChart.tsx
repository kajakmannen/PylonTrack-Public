import { useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { formatExact } from '../../lib/methodology';

export const auditPanel =
  'surface-panel min-w-0 rounded-[var(--radius-panel)] border border-graphite-700 p-4 sm:p-6';

interface ChartRow {
  label: string;
  value: number | null;
  display?: string;
  detail?: string;
}

interface MetricChartProps {
  title: string;
  unit: string;
  scope: string;
  rows: ChartRow[];
}

export function MetricChart({ title, unit, scope, rows }: MetricChartProps) {
  const heading = useId();
  const [selected, setSelected] = useState<number>();
  const [highlighted, setHighlighted] = useState<number>();
  const active = rows[highlighted ?? selected ?? -1];
  const max = Math.max(1, ...rows.map(({ value }) => value ?? 0));

  return (
    <figure className={auditPanel} aria-labelledby={heading}>
      <figcaption className="space-y-2">
        <h3 id={heading} className="font-display text-lg font-semibold text-graphite-50">
          {title}
        </h3>
        <p className="text-sm text-graphite-400">{scope}</p>
      </figcaption>
      <ul className="mt-4 grid gap-2">
        {rows.map(({ label, value, display }, index) => (
          <li key={label}>
            {value === null ? (
              <div className="flex flex-wrap justify-between gap-x-3 px-2 py-2 text-sm text-graphite-400">
                <span>{label}</span>
                <span>Unavailable</span>
              </div>
            ) : (
              <button
                type="button"
                aria-pressed={selected === index}
                onClick={() => {
                  setSelected(selected === index ? undefined : index);
                }}
                onFocus={() => {
                  setHighlighted(index);
                }}
                onBlur={() => {
                  setHighlighted(undefined);
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') setHighlighted(index);
                }}
                onPointerLeave={() => {
                  setHighlighted(undefined);
                }}
                className="grid min-h-11 w-full gap-1.5 rounded px-2 py-2 text-left text-sm text-graphite-100 hover:bg-graphite-800 focus-visible:bg-graphite-800 aria-pressed:bg-graphite-800"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <span>{label}</span>
                  <span className="font-semibold tabular-nums text-graphite-50">
                    {display ?? formatExact(value)}
                  </span>
                </span>
                <span aria-hidden="true" className="h-1.5 rounded-full bg-graphite-700">
                  <span
                    className={`block h-full rounded-full ${index % 2 === 0 ? 'bg-signal-cyan' : 'bg-racing-red-bright'}`}
                    style={{ width: String((value / max) * 100) + '%' }}
                  />
                </span>
              </button>
            )}
          </li>
        ))}
      </ul>
      <div
        role="status"
        className="mt-3 min-h-10 rounded border border-graphite-700 bg-graphite-900/80 px-3 py-2 text-xs leading-relaxed text-graphite-200"
      >
        {active ? (
          <>
            <strong>{active.label}</strong> · {formatExact(active.value)} {unit}
            {active.detail && <p className="mt-1 text-graphite-300">{active.detail}</p>}
          </>
        ) : (
          'Select a bar for its exact value.'
        )}
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
          Exact values <ChevronDown aria-hidden="true" className="inline size-3" />
        </summary>
        <table className="mt-2 w-full table-fixed text-left">
          <caption className="sr-only">
            {title} · {scope}
          </caption>
          <thead className="text-graphite-400">
            <tr>
              <th scope="col" className="w-5/12 py-2">
                Category
              </th>
              <th scope="col" className="py-2 text-right">
                Value ({unit})
              </th>
            </tr>
          </thead>
          <tbody className="text-graphite-100">
            {rows.map(({ label, value }) => (
              <tr key={label} className="border-t border-graphite-700">
                <th scope="row" className="py-2 pr-2 font-normal">
                  {label}
                </th>
                <td className="py-2 text-right tabular-nums">{formatExact(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
