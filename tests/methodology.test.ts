import { describe, expect, it } from 'vitest';
import {
  defaultPeriodId,
  defaultScenarioId,
  estimateElectricity,
  formatDate,
  formatExact,
  formatKwh,
  formatMetric,
  formatPeriod,
  getPeriod,
  methodology,
  readScenarioInput,
  scenarioIds,
} from '../src/lib/methodology';

const baseline = getPeriod('baseline_001');
const supplementary = getPeriod('supplementary');
const cumulative = getPeriod(defaultPeriodId);
const energy = methodology.electricity_calculator;

describe('accepted methodology release', () => {
  it('identifies the presentation dataset and pins its approved source audit', () => {
    expect(methodology.presentation).toBe('provider_neutral_website_projection');
    expect(methodology.source_audit).toEqual({
      release_version: '2026-12-06.4',
      schema_version: '1.1.0',
    });
    expect(() => getPeriod('unapproved')).toThrow();
  });

  it('keeps the fixed historical inventory separate from three inclusive activity periods', () => {
    const snapshot = methodology.historical_code_baseline;
    expect(snapshot.as_of).toBe('2026-12-04');
    expect(snapshot.independently_recounted).toBe(false);
    expect(snapshot.total_source_loc).toBe(snapshot.production_loc + snapshot.test_loc);
    expect(formatDate(snapshot.as_of)).toBe('4 December 2026');
    expect(methodology.reporting.timezone).toBe('Europe/Stockholm');
    expect(formatPeriod(baseline)).toBe('through 4 December 2026 inclusive');
    expect(formatPeriod(supplementary)).toBe('5 December 2026 to 6 December 2026 inclusive');
    expect(formatPeriod(cumulative)).toBe('through 6 December 2026 inclusive');
  });

  it('keeps the audited cohort denominator and distinct attachment accounting', () => {
    const v = cumulative.visual;
    expect(v.observed_prompt_union).toBe(201);
    expect(v.image_input_events).toBe(61);
    expect(v.image_input_events).toBe(
      v.image_only_prompts +
        v.image_assisted_prompts +
        v.visual_no_inline_text_with_nonimage_attachments,
    );
    expect(v.image_instances).toBe(
      v.unique_verified_image_payloads +
        v.repeated_exact_image_instances +
        v.unverified_image_instances,
    );
    expect(
      formatMetric('observed_visual_prompt_share_percent', v.observed_visual_prompt_share_percent),
    ).toBe('30.35%');
    expect(methodology.metric_definitions.observed_visual_prompt_share_percent.unit).toBe(
      'percent',
    );
    expect(methodology.metric_definitions.image_input_events.unit).toBe('events');
    expect(methodology.metric_definitions.image_instances.unit).toBe('images');
  });

  it('retains the assignment and confirmed submission populations', () => {
    expect(cumulative.assignments).toEqual({
      generated_unique_assignments: 126,
      generated_unique_assignment_words: 109459,
      confirmed_native_submissions: 38,
      unique_creations_without_confirmed_transfer: 88,
    });
    expect(cumulative.pending_classification_segments).toBe(515);
    expect(methodology.metric_definitions.generated_unique_assignment_words.unit).toBe('words');
    expect(methodology.metric_definitions.confirmed_native_submissions.basis).toBe(
      'confirmed_link',
    );
  });

  it('keeps recorded telemetry, electricity estimates, observed zeros and unavailable values distinct', () => {
    const definitions = methodology.metric_definitions;
    expect(definitions.input_plus_output_tokens.basis).toBe('derived_from_telemetry');
    expect(definitions.input_tokens.basis).toBe('recorded_telemetry');
    expect(definitions.input_tokens.unit).toBe('tokens');
    expect(definitions).not.toHaveProperty('visible_text_token_estimate');
    expect(definitions.facility_kwh.acceptance_classification).toBe(
      'Conditional benchmark-based estimate',
    );
    expect(definitions.facility_kwh.unit).toBe('kWh');
    expect(formatExact(null)).toBe('Unavailable');
    expect(formatExact(supplementary.visual.image_input_events)).toBe('0');
    expect(formatExact(cumulative.recorded_inference.input_plus_output_tokens)).toBe(
      '1,370,310,755',
    );
  });

  it('preserves the approved development-agent totals and inclusive token accounting in all periods', () => {
    for (const { recorded_inference: t } of methodology.periods) {
      expect(t.input_tokens).toBe(t.cached_input_tokens + t.uncached_input_tokens);
      expect(t.reasoning_tokens_reported_in_output).toBeLessThanOrEqual(t.output_tokens);
      expect(t.input_plus_output_tokens).toBe(t.input_tokens + t.output_tokens);
    }
    expect(
      methodology.periods.map(({ recorded_inference: t }) => [
        t.executions_observed,
        t.input_tokens,
        t.output_tokens,
        t.input_plus_output_tokens,
      ]),
    ).toEqual([
      [10082, 1168703704, 10272391, 1178976095],
      [1178, 190848065, 486595, 191334660],
      [11260, 1359551769, 10758986, 1370310755],
    ]);
  });

  it('projects only reviewed aggregate groups and excludes provider-level records and held metrics', () => {
    expect(Object.keys(methodology).sort()).toEqual(
      [
        'electricity_calculator',
        'historical_code_baseline',
        'metric_definitions',
        'page',
        'periods',
        'presentation',
        'references',
        'release_date',
        'reporting',
        'source_audit',
        'timeline',
      ].sort(),
    );
    for (const period of methodology.periods) {
      expect(Object.keys(period).sort()).toEqual(
        [
          'assignments',
          'end_inclusive',
          'facility_kwh',
          'id',
          'label',
          'pending_classification_segments',
          'recorded_inference',
          'start_inclusive',
          'visual',
        ].sort(),
      );
      expect(Object.keys(period.assignments)).toEqual(Object.keys(cumulative.assignments));
      expect(Object.keys(period.facility_kwh)).toEqual(scenarioIds);
      expect(Object.keys(period.recorded_inference)).toEqual([
        'executions_observed',
        'input_tokens',
        'cached_input_tokens',
        'uncached_input_tokens',
        'output_tokens',
        'reasoning_tokens_reported_in_output',
        'reasoning_breakdown_missing_executions',
        'input_plus_output_tokens',
      ]);
    }
    const projection = JSON.stringify(methodology);
    expect(projection).not.toMatch(
      /owner_attribution_release_control|matched_owner|unique_words|unique_texts|expansion_ratio|conventional_(?:hours|cost)|sek_per_kwh|session_id|rollout_id|recorded_telemetry_available|visible_text_token_estimate|table_2_setting/i,
    );
    expect(Object.keys(energy)).toEqual([
      'basis',
      'joules_per_kwh',
      'benchmark_transfer',
      'cache_parity_sensitivity',
      'scenario_parameters',
      'scenario_sources',
    ]);
  });
});

describe('conditional electricity model', () => {
  it('reproduces all nine period/scenario figures at source precision', () => {
    for (const period of methodology.periods) {
      for (const id of scenarioIds) {
        const estimate = estimateElectricity(
          period.recorded_inference,
          energy.scenario_parameters[id],
        );
        expect(estimate.facilityKwh).toBeCloseTo(period.facility_kwh[id], 11);
      }
    }
    expect(scenarioIds.map((id) => formatKwh(cumulative.facility_kwh[id]))).toEqual([
      '4.1 kWh',
      '7.6 kWh',
      '32.4 kWh',
    ]);
  });

  it('reproduces the central cache-parity stress with the same recorded activity', () => {
    const central = energy.scenario_parameters[defaultScenarioId];
    const parity = estimateElectricity(cumulative.recorded_inference, {
      ...central,
      cached_j_per_token: central.uncached_j_per_token,
    });
    expect(parity.facilityKwh).toBeCloseTo(energy.cache_parity_sensitivity.facility_kwh, 11);
    expect(formatKwh(parity.facilityKwh)).toBe('29.6 kWh');
  });

  it('weights only reported reasoning and applies the fixed and facility terms once', () => {
    const result = estimateElectricity(
      {
        uncached_input_tokens: 100,
        cached_input_tokens: 10,
        output_tokens: 20,
        reasoning_tokens_reported_in_output: 5,
        executions_observed: 2,
      },
      {
        uncached_j_per_token: 2,
        cached_j_per_token: 1,
        output_j_per_token: 3,
        reasoning_output_multiplier: 3,
        fixed_j_per_execution: 5,
        accelerator_share: 0.5,
        pue: 1.2,
      },
    );
    expect(result.acceleratorKwh).toBe(310 / energy.joules_per_kwh);
    expect(result.facilityKwh).toBe((310 / energy.joules_per_kwh / 0.5) * 1.2);
  });

  it('rejects invalid values and preserves zero and fractional energy rates', () => {
    for (const invalid of ['', ' ', '-1', 'Infinity', 'NaN', '0x10', '1e999', '1,000']) {
      expect(readScenarioInput(invalid, false)).toBeNull();
    }
    expect(readScenarioInput('1.5', true)).toBeNull();
    expect(readScenarioInput('9007199254740992', true)).toBeNull();
    expect(readScenarioInput('0', true)).toBe(0);
    expect(readScenarioInput('0.00136', false)).toBe(0.00136);
  });
});
