import projection from '../content/methodologyMetrics.json';

export const methodology = projection;
export const scenarios = {
  low: 'Low',
  central_proxy: 'Central proxy',
  high: 'High',
} as const;
export type ScenarioId = keyof typeof scenarios;
export const scenarioIds = Object.keys(scenarios) as ScenarioId[];

export type ReportingPeriod = (typeof projection.periods)[number];
export type MetricId = keyof typeof projection.metric_definitions;

export const defaultPeriodId = 'project_to_date';
export const defaultScenarioId = 'central_proxy';

export function getPeriod(id: string): ReportingPeriod {
  const period = projection.periods.find((entry) => entry.id === id);
  if (!period) throw new Error(`Unsupported reporting period: ${id}`);
  return period;
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: projection.reporting.timezone,
  dateStyle: 'long',
});

export function formatDate(date: string) {
  return dateFormatter.format(new Date(date + 'T12:00:00Z'));
}

export function formatPeriod(period: ReportingPeriod) {
  return period.start_inclusive
    ? `${formatDate(period.start_inclusive)} to ${formatDate(period.end_inclusive)} inclusive`
    : `through ${formatDate(period.end_inclusive)} inclusive`;
}

const exactFormatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 20 });
const kwhFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const compactFormatter = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 2,
});

export function formatExact(value: number | null) {
  return value === null ? 'Unavailable' : exactFormatter.format(value);
}

export function formatKwh(value: number) {
  return kwhFormatter.format(value) + ' kWh';
}

export function formatMetric(id: MetricId, value: number | null) {
  if (value === null) return formatExact(value);
  if (id === 'facility_kwh') return formatKwh(value);
  if (projection.metric_definitions[id].unit === 'percent') return formatExact(value) + '%';
  return formatExact(value);
}

export function formatCompact(value: number) {
  return compactFormatter.format(value);
}

type RecordedInference = ReportingPeriod['recorded_inference'];
type Assumptions = (typeof projection.electricity_calculator.scenario_parameters)[ScenarioId];

export function estimateElectricity(
  activity: Pick<
    RecordedInference,
    | 'uncached_input_tokens'
    | 'cached_input_tokens'
    | 'output_tokens'
    | 'reasoning_tokens_reported_in_output'
    | 'executions_observed'
  >,
  assumptions: Assumptions,
) {
  const reasoning = activity.reasoning_tokens_reported_in_output;
  const weightedOutput =
    activity.output_tokens - reasoning + reasoning * assumptions.reasoning_output_multiplier;
  const joules =
    activity.uncached_input_tokens * assumptions.uncached_j_per_token +
    activity.cached_input_tokens * assumptions.cached_j_per_token +
    weightedOutput * assumptions.output_j_per_token +
    activity.executions_observed * assumptions.fixed_j_per_execution;
  const acceleratorKwh = joules / projection.electricity_calculator.joules_per_kwh;
  const serverKwh = acceleratorKwh / assumptions.accelerator_share;
  return {
    acceleratorKwh,
    serverKwh,
    facilityKwh: serverKwh * assumptions.pue,
  };
}

export function readScenarioInput(value: string, integer: boolean): number | null {
  if (!/^\d*\.?\d+(?:e[+-]?\d+)?$/i.test(value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) && (!integer || Number.isSafeInteger(number)) ? number : null;
}
