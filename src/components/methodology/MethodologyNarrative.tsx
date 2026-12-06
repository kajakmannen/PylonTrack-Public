import { ArrowDown, CornerDownLeft, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { InfoCard, SectionHeading } from '../ui/Typography';
import { auditPanel } from './MetricChart';

export function MethodologySection({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-graphite-800" aria-labelledby={id}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <SectionHeading id={id} title={title} description={description} />
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}

const workflow = [
  {
    title: 'Define the problem',
    detail: 'Translate competition and training needs into engineering requirements.',
  },
  {
    title: 'Explore alternatives',
    detail: 'Compare approaches and resolve technical constraints.',
  },
  {
    title: 'Define the work package',
    detail: 'Specify the scope, constraints and acceptance criteria.',
  },
  {
    title: 'Approve the scope',
    detail: 'The owner authorises the defined development work.',
    gate: true,
  },
  { title: 'Implement', detail: 'AI tools assist with the scoped engineering changes.' },
  { title: 'Test and verify', detail: 'Run checks and investigate failures against the criteria.' },
  { title: 'Review and correct', detail: 'The owner checks behaviour and steers corrections.' },
  {
    title: 'Accept and authorise release',
    detail: 'The owner accepts the work and separately controls publication.',
    gate: true,
  },
];

const states = [
  ['Proposed', 'The scope, requirements, constraints and acceptance criteria are drafted.'],
  ['Approved', 'The owner authorises implementation within the agreed scope.'],
  [
    'Implemented',
    'The changes and implementation report are ready for review. Corrections can follow.',
  ],
  [
    'Verified',
    'Automated checks provide evidence against defined behaviours. Manual review may still identify issues.',
  ],
  [
    'Accepted',
    'The owner approves the result after reviewing behaviour and evidence. Publication may follow later.',
  ],
  [
    'Published or released',
    'The authorised version is made available through the controlled release process.',
  ],
];

export function MethodologyNarrative() {
  return (
    <>
      <MethodologySection id="technical-leadership" title="Human technical leadership">
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className={auditPanel}>
            <p className="font-display text-2xl font-semibold text-graphite-50">Anders Lindström</p>
            <p className="mt-2 text-sm text-signal-cyan">
              Project owner, developer and technical decision-maker
            </p>
          </div>
          <div className="space-y-4 leading-relaxed text-graphite-200">
            <p>
              Practical RC pylon racing knowledge shapes the requirements for PylonTrack. Anders
              translates the competition environment, judging requirements and training needs into
              intended functions, priorities and constraints.
            </p>
            <p>
              He evaluates alternatives, chooses the architecture and technologies, and steers
              implementation. He sets acceptance criteria, checks results himself, identifies
              incorrect behaviour, directs corrections and decides when work can be accepted and
              released.
            </p>
          </div>
        </div>
      </MethodologySection>

      <MethodologySection
        id="multimodal-engineering"
        title="Engineering is more than written instructions"
        description="Written engineering communication, visual feedback, practical observations and technical judgement all guide development."
      >
        <div className="max-w-3xl space-y-4 leading-relaxed text-graphite-200">
          <p>
            Photographs, screenshots and diagrams help translate practical requirements into
            engineering tasks and give the owner evidence when evaluating behaviour. The owner
            brings the domain expertise to spot an incorrect result and choose a correction.
          </p>
          <p>
            AI tools help turn those requirements and observations into structured work,
            implementation instructions, software, firmware, documentation and verification
            activities. Written and visual activity counts describe parts of that communication.
            Engineering judgement and domain knowledge also shape the result.
          </p>
        </div>
      </MethodologySection>

      <MethodologySection
        id="engineering-toolchain"
        title="AI engineering roles"
        description="PylonTrack uses AI engineering assistants and AI development agents to support different aspects of the engineering process."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <InfoCard title="AI Engineering Assistants">
            Assistants support technical discussions, requirements analysis, exploration of
            engineering alternatives, architecture and concept development, work package
            preparation, development steering and review of implementation results.
          </InfoCard>
          <InfoCard title="AI Development Agents">
            Agents assist with implementing engineering work packages in the development
            environment, including software and firmware development, automated testing, debugging,
            regression investigation and technical documentation.
          </InfoCard>
        </div>
        <p className="mt-4 max-w-3xl leading-relaxed text-graphite-200">
          These roles complement each other and may overlap depending on the engineering task. The
          project owner directs technical work, makes engineering decisions, guides corrections and
          decides when to accept the result.
        </p>
      </MethodologySection>

      <MethodologySection
        id="engineering-workflow"
        title="Structured engineering workflow"
        description="Work moves from requirements to a controlled release through an iterative review cycle."
      >
        <figure className={auditPanel}>
          <ol className="grid gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map(({ title, detail, gate }, index) => (
              <li
                key={title}
                className={`relative rounded-lg border p-4 ${gate ? 'border-signal-cyan/55 bg-signal-cyan/5' : 'border-graphite-700 bg-graphite-900/75'}`}
              >
                <p className="flex items-center gap-2 text-xs font-semibold text-signal-cyan">
                  <span>{index + 1}</span>
                  {gate && (
                    <>
                      <ShieldCheck aria-hidden="true" className="size-4" /> Owner approval gate
                    </>
                  )}
                </p>
                <p className="mt-2 font-semibold text-graphite-50">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-graphite-300">{detail}</p>
                {index < workflow.length - 1 && (
                  <ArrowDown
                    aria-hidden="true"
                    className="absolute -bottom-3.5 right-4 size-4 text-signal-cyan sm:hidden"
                  />
                )}
              </li>
            ))}
          </ol>
          <figcaption className="mt-4 flex items-start gap-2 text-sm leading-relaxed text-graphite-200">
            <CornerDownLeft
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-signal-cyan"
            />
            Test findings and owner review feed corrections back into analysis and implementation.
            The team repeats the checks and review before acceptance.
          </figcaption>
        </figure>
      </MethodologySection>

      <MethodologySection
        id="acceptance-gates"
        title="Work packages and approval gates"
        description="A work package gives a change an identifier, a defined scope and explicit criteria. Each state records a different decision or kind of evidence."
      >
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {states.map(([state, description]) => (
            <div key={state} className={auditPanel}>
              <dt className="font-display font-semibold text-graphite-50">{state}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-graphite-300">{description}</dd>
            </div>
          ))}
        </dl>
      </MethodologySection>

      <MethodologySection
        id="engineering-verification"
        title="Automated testing and human verification"
        description="Unit, integration, end-to-end and regression tests provide repeatable evidence for defined behaviour. Deterministic simulation and virtual hardware add controlled test conditions."
      >
        <p className="mb-5 max-w-3xl leading-relaxed text-graphite-200">
          Manual visual and operational review can reveal gaps in test coverage or misunderstood
          requirements. Physical UWB testing and measurements remain future validation work.
        </p>
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard title="Staggered aircraft starts">
            Owner review caught simultaneous starts in the simulator. The correction releases
            aircraft one second apart, with independent timing and regression verification.
          </InfoCard>
          <InfoCard title="Thermal result-slip printing">
            The owner found a discrepancy between the generated receipt preview and actual simulator
            printing. The follow-up verified the browser print workflow itself.
          </InfoCard>
          <InfoCard title="Competition-specific requirements">
            The owner used RC pylon racing knowledge to guide judging behaviour, cut semantics, lane
            colours and other competition requirements.
          </InfoCard>
        </div>
      </MethodologySection>
    </>
  );
}

export function MethodologyLessons() {
  return (
    <MethodologySection id="engineering-lessons" title="Benefits, challenges and lessons learned">
      <div className="grid gap-4 md:grid-cols-3">
        <InfoCard title="Benefits">
          AI assistance helps explore alternatives, implement across software, firmware and
          mechanical development, structure documentation, develop tests, investigate regressions
          and learn across disciplines.
        </InfoCard>
        <InfoCard title="Challenges">
          Requirements can be misunderstood, suggestions can sound plausible while being incorrect,
          and implementations can be incomplete. Tools carry different context, and regressions can
          appear even after tests pass. Generated previews also need checking against actual
          application behaviour.
        </InfoCard>
        <InfoCard title="Limits of the evidence">
          Generated work needs repeated verification and domain review. Tests reflect their coverage
          and assumptions. Physical measurements are a separate step. Inference telemetry is
          incomplete, electricity depends on assumptions, and communication metrics cover only part
          of the engineering effort.
        </InfoCard>
      </div>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-graphite-100">
        AI-assisted engineering depends on human judgement, clear requirements, structured
        implementation and rigorous verification.
      </p>
    </MethodologySection>
  );
}
