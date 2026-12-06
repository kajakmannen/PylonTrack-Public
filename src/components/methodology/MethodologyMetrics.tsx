import { useState } from 'react';
import { ExternalLink } from '../ui/ExternalLink';
import { ButtonLink } from '../ui/Button';
import { hrefFor } from '../../lib/router';
import { benchTestRigAssembledOn } from '../../content/benchTestRig';
import {
  defaultPeriodId,
  formatCompact,
  formatDate,
  formatExact,
  formatKwh,
  formatMetric,
  formatPeriod,
  getPeriod,
  methodology,
  scenarioIds,
  scenarios,
  type MetricId,
  type ReportingPeriod,
} from '../../lib/methodology';
import { auditPanel, MetricChart } from './MetricChart';
import { MethodologySection } from './MethodologyNarrative';

type MetricEntry = [id: MetricId, value: number | null];
type EnergyReference = keyof typeof methodology.references;

const historical = methodology.historical_code_baseline;
const energy = methodology.electricity_calculator;

export const auditSelect =
  'min-h-11 w-full rounded-md border border-graphite-600 bg-graphite-900 px-3 py-2 text-sm text-graphite-50';

function MetricCards({ entries }: { entries: MetricEntry[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {entries.map(([id, value]) => {
        const definition = methodology.metric_definitions[id];
        return (
          <div className={auditPanel} key={id}>
            <dt className="text-sm font-semibold text-graphite-200">{definition.label}</dt>
            <dd className="mt-2 text-2xl font-semibold break-words text-graphite-50 tabular-nums">
              {formatMetric(id, value)}
            </dd>
            <dd className="mt-1 text-xs leading-relaxed text-graphite-400">
              {definition.population}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

export function PeriodSelect({
  id,
  value,
  onChange,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label htmlFor={id} className="grid gap-1 text-sm font-semibold text-graphite-200">
      Reporting period
      <select
        id={id}
        className={auditSelect}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {methodology.periods.map((period) => (
          <option key={period.id} value={period.id}>
            {period.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function EngineeringOutput() {
  const date = formatDate(historical.as_of);
  const sourceRows = (['production_loc', 'test_loc'] as const).map((id) => ({
    label: methodology.metric_definitions[id].label,
    value: historical[id],
    detail: methodology.metric_definitions[id].population,
  }));
  const timeline = [
    ...methodology.timeline,
    {
      date: benchTestRigAssembledOn,
      label: 'Mechanical bench test rig assembly recorded in the Engineering Journey',
    },
    {
      date: methodology.release_date,
      label: 'Audit closed and owner-approved data release issued',
    },
  ].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <MethodologySection
      id="engineering-output"
      title="Engineering output and development timeline"
      description={`Historical code snapshot · ${date}. These figures describe the frozen, owner-supplied Baseline 001 inventory. The audit used the supplied inventory without an independent recount.`}
    >
      <MetricCards
        entries={[
          ['source_files', historical.source_files],
          ['total_source_loc', historical.total_source_loc],
          ['documentation_lines', historical.documentation_lines],
        ]}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <MetricChart
          title="Production and test source code"
          unit="LOC"
          rows={sourceRows}
          scope={`Historical code snapshot · ${date}. Documentation is counted separately.`}
        />
        <div className={auditPanel}>
          <h3 className="font-display text-lg font-semibold text-graphite-50">
            Development timeline
          </h3>
          <ol className="mt-3 space-y-3 border-l border-graphite-600 pl-4 text-sm">
            {timeline.map(({ date, label }) => (
              <li key={label}>
                <time dateTime={date} className="block font-semibold text-signal-cyan">
                  {formatDate(date)}
                </time>
                <p className="text-graphite-200">{label}</p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-sm text-graphite-300">
            Supplementary records extend activity coverage. The historical source figures stay fixed
            to the snapshot date. The project's current stage is Hardware &amp; Mechanical
            Preparation.
          </p>
          <div className="mt-4">
            <ButtonLink variant="secondary" href={hrefFor('/development', 'engineering-journey')}>
              Engineering Journey
            </ButtonLink>
          </div>
        </div>
      </div>
    </MethodologySection>
  );
}

function CommunicationMetrics({ period }: { period: ReportingPeriod }) {
  const { assignments, visual } = period;
  const visualRows = (
    [
      ['image_only_prompts', 'Strict image-only'],
      ['image_assisted_prompts', 'Image-assisted'],
      ['visual_no_inline_text_with_nonimage_attachments', 'No inline text, other attachments'],
    ] as const
  ).map(([id, label]) => ({
    label,
    value: visual[id],
    detail: methodology.metric_definitions[id].population,
  }));
  // The assessed group is fixed and its supplied cumulative row is already deduplicated.
  return (
    <>
      <MetricCards
        entries={[
          ['generated_unique_assignments', assignments.generated_unique_assignments],
          ['generated_unique_assignment_words', assignments.generated_unique_assignment_words],
          ['confirmed_native_submissions', assignments.confirmed_native_submissions],
          ['pending_classification_segments', period.pending_classification_segments],
        ]}
      />
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-graphite-300">
        Actual use remains unknown for the{' '}
        {formatExact(assignments.unique_creations_without_confirmed_transfer)} unique creations
        without a confirmed transfer. A confirmed transfer links a unique assignment to a retained
        coding-agent submission. A model execution is a separate inference record. Pending
        classification limits coverage.
      </p>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <div className={auditPanel}>
          <h3 className="font-display text-lg font-semibold text-graphite-50">
            Visual input in the observed cohort
          </h3>
          <p className="mt-3 text-3xl font-semibold text-signal-cyan">
            {formatMetric(
              'observed_visual_prompt_share_percent',
              visual.observed_visual_prompt_share_percent,
            )}
          </p>
          <p className="mt-1 text-sm text-graphite-200">
            {formatExact(visual.image_input_events)} of {formatExact(visual.observed_prompt_union)}{' '}
            scoped prompts
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            {(
              [
                ['image_instances', 'Submitted images'],
                ['unique_verified_image_payloads', 'Distinct byte-verified images'],
                ['repeated_exact_image_instances', 'Exact repeat submissions'],
                ['unverified_image_instances', 'Unresolved byte identities'],
              ] as const
            ).map(([id, label]) => (
              <div key={id} className="border-t border-graphite-700 pt-2">
                <dt className="text-graphite-300">{label}</dt>
                <dd className="mt-1 font-semibold text-graphite-50">{formatExact(visual[id])}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-graphite-300">
            The share describes the fixed observed prompt cohort. Image attachments are counted
            separately from prompt events. For submissions without inline text, the audit used
            nearby approved context to establish scope. Image subjects remain unevaluated.
          </p>
        </div>
        <MetricChart
          title="Kinds of visual input"
          unit="events"
          rows={visualRows}
          scope={`${period.label} · ${formatPeriod(period)}`}
        />
      </div>
    </>
  );
}

const inferenceDetails = [
  'executions_observed',
  'input_tokens',
  'cached_input_tokens',
  'uncached_input_tokens',
  'output_tokens',
  'reasoning_tokens_reported_in_output',
  'reasoning_breakdown_missing_executions',
  'input_plus_output_tokens',
] as const;

function InferenceMetrics({ period }: { period: ReportingPeriod }) {
  const telemetry = period.recorded_inference;
  const scope = `${period.label} · ${formatPeriod(period)}. Available development-agent telemetry.`;
  const executionRows = methodology.periods.map((reportingPeriod) => ({
    label: reportingPeriod.label,
    value: reportingPeriod.recorded_inference.executions_observed,
    detail: formatPeriod(reportingPeriod),
  }));
  const tokenRows = (
    [
      ['input_tokens', 'Recorded input tokens'],
      ['output_tokens', 'Recorded output tokens'],
    ] as const
  ).map(([id, label]) => ({
    label,
    value: telemetry[id],
    display: formatCompact(telemetry[id]),
    detail: methodology.metric_definitions[id].population,
  }));

  return (
    <>
      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <div className={auditPanel}>
          <p className="text-sm font-semibold text-graphite-300">
            Recorded development-agent model executions
          </p>
          <p className="mt-1 text-2xl font-semibold text-graphite-50">
            {formatExact(telemetry.executions_observed)}
          </p>
        </div>
        <div className={auditPanel}>
          <p className="text-sm font-semibold text-graphite-300">
            Recorded development-agent input plus output
          </p>
          <p className="mt-1 text-2xl font-semibold text-graphite-50">
            {formatExact(telemetry.input_plus_output_tokens)} tokens
          </p>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <MetricChart
          title="Recorded model executions by period"
          unit="executions"
          scope="Available development-agent telemetry. Project to date includes the baseline and supplementary periods."
          rows={executionRows}
        />
        <MetricChart
          key={period.id + '-tokens'}
          title="Recorded input and output tokens"
          unit="tokens"
          scope={scope}
          rows={tokenRows}
        />
      </div>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-graphite-300">
        A token is a unit of model-processed information and can be part of a word. Inclusive input
        already contains cache reads. Output already contains reported reasoning tokens. Some
        retained development-agent coverage ends before the supplementary window. The recorded
        totals cover only the inference activity observed in the audit.
      </p>
      <details className={`mt-4 ${auditPanel}`}>
        <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
          Token categories and visible-text estimates
        </summary>
        <p className="mt-3 text-sm leading-relaxed text-graphite-300">
          Engineering-assistant inference telemetry is unavailable in the audit. Estimated
          visible-text tokens describe scoped text using character counts and stay outside recorded
          inference totals. The audit supplies no combined visible-text token estimate.
        </p>
        <table className="mt-4 w-full max-w-2xl table-fixed text-left text-sm">
          <caption className="pb-2 text-left font-semibold text-graphite-50">
            Recorded development-agent inference · {period.label}
          </caption>
          <tbody>
            {inferenceDetails.map((id) => (
              <tr className="border-t border-graphite-700" key={id}>
                <th scope="row" className="w-7/12 py-2 pr-2 font-normal text-graphite-300">
                  {methodology.metric_definitions[id].label}
                </th>
                <td className="py-2 text-right text-graphite-50 tabular-nums">
                  {formatExact(telemetry[id])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}

function ElectricityScenarios({ period }: { period: ReportingPeriod }) {
  const rows = scenarioIds.map((id) => ({
    label: scenarios[id],
    value: period.facility_kwh[id],
    display: formatKwh(period.facility_kwh[id]),
    detail: methodology.metric_definitions.facility_kwh.population,
  }));
  return (
    <>
      <div className="grid gap-4 lg:grid-cols-2">
        <MetricChart
          key={period.id}
          title="Conditional facility electricity"
          unit="kWh"
          rows={rows}
          scope={`${period.label} · ${formatPeriod(period)}. Recorded AI development-agent inference.`}
        />
        <div className={auditPanel}>
          <h3 className="font-display text-lg font-semibold text-graphite-50">
            Benchmark transfer and cache sensitivity
          </h3>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-graphite-200">
            <p>
              The coefficients use incremental, idle-subtracted GPU benchmark slopes.{' '}
              {formatExact(
                energy.benchmark_transfer.recorded_calls_above_reference_context_setting_percent,
              )}
              % of project-to-date recorded calls exceeded the benchmark's{' '}
              {formatExact(energy.benchmark_transfer.reference_context_setting_tokens)}-token
              reference context setting. Actual serving hardware, batching and cache energy remain
              unknown.
            </p>
            <p>
              The project-to-date central cache-parity stress gives{' '}
              <strong className="text-graphite-50">
                {formatKwh(energy.cache_parity_sensitivity.facility_kwh)}
              </strong>{' '}
              when the cache-read rate is set equal to the uncached input rate.
            </p>
            <p>
              These cases leave engineering-assistant inference, image-specific inference,
              unobserved agent calls, workstation electricity, networking, training and hardware
              manufacturing outside their scope. Total project electricity consumption remains
              unknown.
            </p>
          </div>
        </div>
      </div>
      <details className={`mt-4 ${auditPanel}`}>
        <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
          Scenario assumptions and references
        </summary>
        <p className="mt-3 text-sm text-graphite-300">
          The benchmark did not publish its fitted fixed per-call term. The approved cases use zero
          for that term, an assumed accelerator share of server power and one facility PUE
          multiplier. The three cases illustrate different assumptions. Their bounds are scenario
          values.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {scenarioIds.map((id) => {
            const a = energy.scenario_parameters[id];
            const source = energy.scenario_sources[id];
            return (
              <div key={id} className="min-w-0 border-t border-graphite-700 pt-3 text-sm">
                <h3 className="font-semibold text-graphite-50">{scenarios[id]}</h3>
                <p className="mt-2 leading-relaxed text-graphite-300">
                  {formatExact(a.uncached_j_per_token)} uncached,{' '}
                  {formatExact(a.cached_j_per_token)} cached and {formatExact(a.output_j_per_token)}{' '}
                  output joules per token. Accelerator share {formatExact(a.accelerator_share)}, PUE{' '}
                  {formatExact(a.pue)}.
                </p>
                <p className="mt-2 text-graphite-300">
                  Facility PUE audit reference <code>{source.pue_reference_id}</code>
                </p>
              </div>
            );
          })}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          <li>
            <AuditReference
              id={energy.scenario_sources.central_proxy.benchmark_reference_id as EnergyReference}
              label="GPU benchmark coefficients (Table 2)"
            />
          </li>
          <li>
            <AuditReference
              id={
                energy.scenario_sources.central_proxy
                  .accelerator_share_reference_id as EnergyReference
              }
              label="Accelerator share comparator"
            />
          </li>
          <li>
            <AuditReference
              id={energy.cache_parity_sensitivity.motivating_reference_id as EnergyReference}
              label="Cache-serving research"
            />
          </li>
        </ul>
      </details>
    </>
  );
}

function AuditReference({ id, label }: { id: EnergyReference; label: string }) {
  return <ExternalLink link={{ label, url: methodology.references[id] }} />;
}

export function RecordedActivity() {
  const [periodId, setPeriodId] = useState(defaultPeriodId);
  const period = getPeriod(periodId);
  return (
    <>
      <MethodologySection
        id="engineering-communication"
        title="Engineering communication analytics"
        description="Unique generated assignments, confirmed native submissions and visual prompt events describe different parts of the work."
      >
        <div className="mb-5 flex flex-wrap items-end gap-x-6 gap-y-2">
          <PeriodSelect id="activity-period" value={periodId} onChange={setPeriodId} />
          <p role="status" className="pb-1 text-sm text-graphite-300">
            {period.label} · {formatPeriod(period)} · {methodology.reporting.timezone}
          </p>
        </div>
        <p className="mb-5 max-w-3xl text-sm text-graphite-300">
          This period applies to communication, inference and the electricity scenarios below.
          Project to date uses the audit's supplied cumulative records with unique counts
          deduplicated across periods.
        </p>
        <CommunicationMetrics key={period.id} period={period} />
      </MethodologySection>
      <MethodologySection
        id="inference-activity"
        title="Recorded AI inference activity"
        description="The audit reconciled compatible development-agent telemetry. The aggregate totals cover recorded executions, inputs and outputs within the available reporting periods."
      >
        <InferenceMetrics period={period} />
      </MethodologySection>
      <MethodologySection
        id="electricity-scenarios"
        title="Conditional AI inference electricity scenarios"
        description="Recorded inference activity is observed in the available telemetry. Electricity is estimated conditionally from benchmark assumptions for recorded coding-agent inference."
      >
        <ElectricityScenarios period={period} />
      </MethodologySection>
    </>
  );
}
