import { ArrowUpRight } from 'lucide-react';
import { ButtonLink } from '../components/ui/Button';
import { PageHeader } from '../components/ui/PageHeader';
import { ElectricityCalculator } from '../components/methodology/ElectricityCalculator';
import { auditPanel } from '../components/methodology/MetricChart';
import { EngineeringOutput, RecordedActivity } from '../components/methodology/MethodologyMetrics';
import {
  MethodologyLessons,
  MethodologyNarrative,
  MethodologySection,
} from '../components/methodology/MethodologyNarrative';
import { formatDate, getPeriod, methodology } from '../lib/methodology';
import { hrefFor } from '../lib/router';

const introduction =
  'PylonTrack combines human domain expertise and technical decision-making with AI-assisted analysis, development and verification. This page documents how the project is developed, how engineering quality is evaluated and how the work is measured.';

export function MethodologyPage() {
  return (
    <>
      <PageHeader
        eyebrow={methodology.page.navigation_label}
        title={methodology.page.title}
        description={introduction}
        actions={
          <ButtonLink variant="secondary" href={hrefFor('/development', 'engineering-journey')}>
            Engineering Journey <ArrowUpRight aria-hidden="true" className="size-4" />
          </ButtonLink>
        }
      />
      <div className="mx-auto grid max-w-6xl gap-5 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <p className="self-center text-xl leading-relaxed font-semibold text-graphite-100 sm:text-2xl">
          Human expertise defines the direction. AI assists the engineering. Verification and human
          acceptance determine what can be trusted.
        </p>
        <aside aria-label="Accepted audit release" className={auditPanel}>
          <p className="text-sm font-semibold text-graphite-50">
            Engineering Effort &amp; AI Energy Audit · {getPeriod('baseline_001').label}
          </p>
          <p className="mt-1 text-sm font-semibold text-signal-cyan">
            Approved source audit release {methodology.source_audit.release_version}
          </p>
          <p className="mt-2 text-sm text-graphite-300">
            Independently reviewed and accepted by the project owner.
          </p>
        </aside>
      </div>
      <MethodologyNarrative />
      <EngineeringOutput />
      <RecordedActivity />
      <ElectricityCalculator />
      <MethodologyLessons />
      <AuditMethodology />
    </>
  );
}

function AuditMethodology() {
  return (
    <MethodologySection
      id="audit-methodology"
      title="Audit methodology, coverage and limitations"
      description="Baseline 001 documents the retained records, counting rules and limits of the approved public snapshot. The audit and its supporting tooling passed 102 audit and builder tests and 11 offline browser tests. The release was independently reviewed and formally accepted by the owner."
    >
      <div className="grid gap-3">
        <details className={auditPanel}>
          <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
            Source inventory and coverage
          </summary>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-graphite-300">
            Baseline 001 includes approved records through{' '}
            {formatDate(methodology.reporting.baseline_end_inclusive)}. Supplementary activity runs
            from {formatDate(methodology.reporting.supplementary_start_inclusive)} through{' '}
            {formatDate(methodology.reporting.latest_approved_event_date)} inclusive. All reporting
            dates use {methodology.reporting.timezone}. Earlier work, unobserved device histories,
            partial exports and records outside the approved scope limit coverage.
          </p>
          <dl className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="border-t border-graphite-700 pt-2 text-sm">
              <dt className="font-semibold text-graphite-50">AI engineering assistants</dt>
              <dd className="mt-1 text-graphite-300">
                Retained conversation records inform the assignment and communication measures.
                Inference telemetry is unavailable for this source category.
              </dd>
            </div>
            <div className="border-t border-graphite-700 pt-2 text-sm">
              <dt className="font-semibold text-graphite-50">AI development agents</dt>
              <dd className="mt-1 text-graphite-300">
                Retained execution records supply the reconciled inference totals. Coverage varies
                within the audit windows.
              </dd>
            </div>
          </dl>
        </details>
        <details className={auditPanel}>
          <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
            Classification and duplicate detection
          </summary>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-graphite-300">
            <p>
              The audit classifies retained sources by project scope and type of evidence.
              Text-equivalent assignments are grouped while substantive revisions remain distinct.
              Native submissions require confirmed linkage. Uncertain classification segments remain
              pending. The visual audit groups exact image bytes for distinct identities and
              preserves repeated instances as submissions.
            </p>
            <p>
              Model executions use reconciled, distinct response or accounting records. An execution
              can have recorded output with no usable reasoning breakdown. The separate visible-text
              estimate uses the ceiling of character count divided by four for each record and
              category. It describes scoped text only.
            </p>
            <p>
              Historical repository analysis uses the owner-supplied snapshot on{' '}
              {formatDate(methodology.historical_code_baseline.as_of)}. Production and test lines
              constitute source LOC in that inventory. Documentation lines have their own count.
              These counts describe the inventory and test source volume.
            </p>
          </div>
        </details>
        <details className={auditPanel}>
          <summary className="w-fit cursor-pointer font-semibold text-signal-cyan">
            Reproducibility and public disclosure
          </summary>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-graphite-300">
            <p>
              This provider-neutral presentation uses selected aggregates from approved audit
              release {methodology.source_audit.release_version}, which uses schema{' '}
              {methodology.source_audit.schema_version}. The handoff provides metric definitions,
              reporting windows, benchmark sources and fingerprints. A new audit snapshot needs a
              fresh review, owner acceptance and a separate publication decision.
            </p>
            <p>
              The public page uses approved aggregates. Conditional electricity cases use the
              available development-agent tokens and benchmark assumptions. Audit reproducibility
              and software testing establish evidence about the records and tooling. Physical UWB
              performance requires future bench and flight measurements.
            </p>
          </div>
        </details>
      </div>
      <div className="mt-5 flex flex-wrap gap-3">
        <ButtonLink variant="secondary" href={hrefFor('/development')}>
          Physical development
        </ButtonLink>
        <ButtonLink variant="secondary" href={hrefFor('/about')}>
          About PylonTrack
        </ButtonLink>
      </div>
    </MethodologySection>
  );
}
