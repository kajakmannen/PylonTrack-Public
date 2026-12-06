import { useState } from 'react';
import { Button } from '../ui/Button';
import {
  defaultPeriodId,
  defaultScenarioId,
  estimateElectricity,
  formatExact,
  formatKwh,
  formatPeriod,
  getPeriod,
  methodology,
  readScenarioInput,
  scenarioIds,
  scenarios,
  type ScenarioId,
} from '../../lib/methodology';
import { auditPanel } from './MetricChart';
import { auditSelect, PeriodSelect } from './MethodologyMetrics';
import { MethodologySection } from './MethodologyNarrative';

const energy = methodology.electricity_calculator;
const fields = [
  { id: 'uncached_input_tokens', label: 'Uncached input tokens', integer: true, source: 'tokens' },
  { id: 'cached_input_tokens', label: 'Cached input tokens', integer: true, source: 'tokens' },
  { id: 'output_tokens', label: 'Output tokens', integer: true, source: 'tokens' },
  {
    id: 'uncached_j_per_token',
    label: 'Uncached input (J/token)',
    integer: false,
    source: 'rates',
  },
  { id: 'cached_j_per_token', label: 'Cached input (J/token)', integer: false, source: 'rates' },
  { id: 'output_j_per_token', label: 'Output (J/token)', integer: false, source: 'rates' },
] as const;
type FieldId = (typeof fields)[number]['id'];
type CustomInputs = Partial<Record<FieldId, string>>;

export function ElectricityCalculator() {
  const [periodId, setPeriodId] = useState(defaultPeriodId);
  const [scenarioId, setScenarioId] = useState<ScenarioId>(defaultScenarioId);
  const [mode, setMode] = useState<'project' | 'custom'>('project');
  const [custom, setCustom] = useState<CustomInputs>({});
  const period = getPeriod(periodId);
  const activity = period.recorded_inference;
  const preset = energy.scenario_parameters[scenarioId];

  const fieldValue = (field: (typeof fields)[number]) =>
    custom[field.id] ?? String(field.source === 'tokens' ? activity[field.id] : preset[field.id]);

  const values = fields.map((field) => readScenarioInput(fieldValue(field), field.integer));
  const [uncached, cached, output, uncachedRate, cachedRate, outputRate] = values;
  const customResult =
    uncached != null &&
    cached != null &&
    output != null &&
    uncachedRate != null &&
    cachedRate != null &&
    outputRate != null
      ? estimateElectricity(
          {
            uncached_input_tokens: uncached,
            cached_input_tokens: cached,
            output_tokens: output,
            reasoning_tokens_reported_in_output: 0,
            executions_observed: 0,
          },
          {
            ...preset,
            uncached_j_per_token: uncachedRate,
            cached_j_per_token: cachedRate,
            output_j_per_token: outputRate,
          },
        )
      : null;
  const result = mode === 'project' ? estimateElectricity(activity, preset) : customResult;
  const validResult = result && Number.isFinite(result.facilityKwh) ? result : null;
  const reset = () => {
    setPeriodId(defaultPeriodId);
    setScenarioId(defaultScenarioId);
    setMode('project');
    setCustom({});
  };

  return (
    <MethodologySection
      id="electricity-calculator"
      title="Electricity scenario calculator"
      description="Reproduce the approved cases or explore a hypothetical token mix and energy intensity. Calculations run locally in your browser."
    >
      <div className={auditPanel}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className="space-y-5">
            <fieldset>
              <legend className="text-sm font-semibold text-graphite-200">Calculator mode</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {(
                  [
                    ['project', 'Approved project data'],
                    ['custom', 'Hypothetical inputs'],
                  ] as const
                ).map(([id, label]) => (
                  <label
                    key={id}
                    className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-graphite-600 px-3 text-sm text-graphite-100 has-checked:border-signal-cyan"
                  >
                    <input
                      type="radio"
                      name="electricity-mode"
                      value={id}
                      checked={mode === id}
                      onChange={() => {
                        setMode(id);
                        setCustom({});
                      }}
                      className="accent-signal-cyan"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <PeriodSelect
                id="calculator-period"
                value={periodId}
                onChange={(value) => {
                  setPeriodId(value);
                  setCustom({});
                }}
              />
              <label className="grid gap-1 text-sm font-semibold text-graphite-200">
                {mode === 'project' ? 'Benchmark scenario' : 'Benchmark starting assumptions'}
                <select
                  className={auditSelect}
                  value={scenarioId}
                  onChange={(event) => {
                    setScenarioId(event.target.value as ScenarioId);
                    setCustom({});
                  }}
                >
                  {scenarioIds.map((id) => (
                    <option value={id} key={id}>
                      {scenarios[id]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            {mode === 'custom' && (
              <fieldset>
                <legend className="text-sm font-semibold text-graphite-200">
                  Hypothetical inputs
                </legend>
                <p id="custom-guidance" className="mt-1 text-sm leading-relaxed text-graphite-300">
                  Enter whole token counts and finite non-negative rates. Input tokens are split
                  between cached and uncached. Include any reasoning in output tokens once. Changing
                  the period or starting assumptions reloads these fields.
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {fields.map((field, index) => (
                    <label className="grid gap-1 text-sm text-graphite-100" key={field.id}>
                      {field.label}
                      <input
                        className={`${auditSelect} aria-invalid:border-racing-red-bright`}
                        type="text"
                        inputMode={field.integer ? 'numeric' : 'decimal'}
                        autoComplete="off"
                        value={fieldValue(field)}
                        aria-invalid={values[index] === null}
                        aria-describedby="custom-guidance"
                        onChange={(event) => {
                          setCustom({ ...custom, [field.id]: event.target.value });
                        }}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <Button onClick={reset}>Reset calculator</Button>
          </div>
          <div className="rounded-lg border border-signal-cyan/40 bg-graphite-900/80 p-4 sm:p-5">
            <h3 className="font-display text-lg font-semibold text-graphite-50">
              {mode === 'project' ? 'Approved project scenario' : 'Hypothetical scenario'}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-graphite-300">
              {mode === 'project'
                ? `${period.label} · ${formatPeriod(period)} · ${scenarios[scenarioId]}`
                : `Visitor inputs · ${scenarios[scenarioId]} overhead assumptions`}
            </p>
            <div aria-live="polite" className="mt-3">
              {validResult ? (
                <>
                  <p
                    className="text-3xl font-semibold break-words text-signal-cyan tabular-nums"
                    data-testid="facility-result"
                  >
                    {formatKwh(validResult.facilityKwh)}
                  </p>
                  <p className="mt-1 text-sm text-graphite-200">Conditional facility estimate</p>
                </>
              ) : (
                <p className="font-semibold text-graphite-100">
                  {customResult
                    ? 'The estimate is too large to calculate.'
                    : 'Enter a valid value in each field to calculate an estimate.'}
                </p>
              )}
            </div>
            <dl className="mt-4 grid gap-3 border-t border-graphite-700 pt-3 text-sm">
              <div>
                <dt className="text-graphite-400">Accelerator share and facility PUE</dt>
                <dd className="text-graphite-100">
                  {formatExact(preset.accelerator_share)} share · {formatExact(preset.pue)} PUE
                </dd>
              </div>
              {mode === 'project' && (
                <div>
                  <dt className="text-graphite-400">Uncached, cached and output energy rates</dt>
                  <dd className="text-graphite-100">
                    {formatExact(preset.uncached_j_per_token)},{' '}
                    {formatExact(preset.cached_j_per_token)} and{' '}
                    {formatExact(preset.output_j_per_token)} J/token
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-graphite-300">
          Multiply uncached input, cached input and output by their respective joules per token. The
          approved cases use zero fixed joules per execution and a reasoning multiplier of one.
          Divide the sum by joules per kWh and by the accelerator share, then multiply by facility
          power usage effectiveness (PUE) once. Results are rounded for display.
        </p>
      </div>
    </MethodologySection>
  );
}
