import { ButtonLink } from '../components/ui/Button';
import { ExternalLink } from '../components/ui/ExternalLink';
import { Hero } from '../components/ui/Hero';
import { InfoCard, SectionHeading } from '../components/ui/Typography';
import { MilestoneCard } from '../components/ui/MilestoneCard';
import { DisclaimerPanel, TechnicalPanel } from '../components/ui/Panels';
import { CourseDiagram } from '../components/ui/CourseDiagram';
import { WebsiteUpdates } from '../components/ui/WebsiteUpdates';
import { milestones, nextMajorMilestone } from '../content/milestones';
import { externalLinks } from '../content/links';
import { projectInfo, siteConfig } from '../content/site';
import { physicalUwbMilestone } from '../content/physicalUwb';
import { websiteUpdatesForView } from '../content/websiteUpdates';
import { hrefFor } from '../lib/router';
import type { ReactNode } from 'react';
import { Cpu, Gauge, Radar } from 'lucide-react';
import type { PrincipleIcon } from '../types/content';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';
const sectionBorder = `${sectionClass} border-t border-graphite-800`;
const visibleUpdates = websiteUpdatesForView(import.meta.env.DEV);

const courseFacts = [
  { value: '180 m', label: 'P1 to P2' },
  { value: '180 m', label: 'P1 to P3' },
  { value: '40 m', label: 'P2 to P3' },
  { value: '400 m', label: 'Nominal lap' },
  { value: '10', label: 'Laps in a race' },
];

const journeyHighlights = [
  'Identifying the challenge',
  'Evaluating alternative technologies',
  'Selecting the UWB architecture',
  'Building a virtual hardware laboratory',
  'Developing firmware',
  'Building an interactive simulator',
];

const principleIcons: Record<PrincipleIcon, ReactNode> = {
  visibility: <Radar className="size-5" />,
  labels: <Gauge className="size-5" />,
  independence: <Cpu className="size-5" />,
};

export function HomePage() {
  return (
    <>
      <Hero
        aside={
          <div className="rounded-sm border border-signal-cyan/50 bg-navy-950/75 p-4 shadow-glow backdrop-blur-sm">
            <p className="telemetry-label text-signal-cyan">Course overview · conceptual</p>
            <div className="mt-3">
              <CourseDiagram />
            </div>
            <dl className="mt-3 grid grid-cols-5 gap-2 text-center">
              {courseFacts.map((fact) => (
                <div key={fact.label}>
                  <dt className="text-[0.65rem] leading-tight text-graphite-400">{fact.label}</dt>
                  <dd className="font-display mt-1 text-base font-bold text-graphite-50">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        }
        eyebrow={siteConfig.developmentState}
        title={
          <>
            <span className="block">High-speed racing.</span>
            <span className="block text-racing-red-bright">Precision judging.</span>
          </>
        }
        description={
          <>
            <p className="text-graphite-100">
              Developing an electronic judging and timing system for RC pylon racing.
            </p>
            <p className="mt-4">
              PylonTrack is an independent engineering initiative developing an automated judging
              and timing system designed to make pylon racing competitions easier to organise and
              help secure the future of the sport.
            </p>
          </>
        }
        actions={
          <>
            <ButtonLink href={hrefFor('/simulator')} variant="racing">
              Try the interactive simulator
            </ButtonLink>
            <ButtonLink href={hrefFor('/technology')} variant="secondary">
              Discover the technology
            </ButtonLink>
            <span className="inline-flex items-center rounded-sm bg-navy-950/75 px-2 backdrop-blur-sm">
              <ButtonLink href={hrefFor('/support')} variant="ghost">
                Support PylonTrack →
              </ButtonLink>
            </span>
          </>
        }
      />
      <WebsiteUpdates updates={visibleUpdates} />
      <section className={sectionClass} aria-labelledby="challenge-heading">
        <SectionHeading
          eyebrow="Securing the future of pylon racing"
          title="Running a competition takes many people"
          description="Arranging a national pylon racing competition traditionally requires many manual judges and competition officials, and each event depends on finding them."
        />
        <div className="mt-6 max-w-3xl space-y-4 leading-relaxed text-graphite-300">
          <p>
            Reducing the number of officials needed to judge each turn could make competitions
            easier to organise and help the sport grow. PylonTrack explores that possibility.
          </p>
          <p>
            PylonTrack is one of several efforts exploring automated judging and timing in RC pylon
            racing. We are aware of at least one other development initiative in the Netherlands
            pursuing similar objectives.
          </p>
          <p>
            Our knowledge of that system's technical implementation remains very limited. PylonTrack
            represents an independent, non-commercial engineering initiative driven by a desire to
            learn, explore technology and contribute to the future of the sport.
          </p>
        </div>
        <div className="mt-6">
          <ExternalLink link={externalLinks.facebookGroup} />
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="tech-heading">
        <SectionHeading
          eyebrow="From challenge to technology"
          title="Evaluating the options and choosing UWB"
          description="The project compared alternative sensing technologies and selected an ultra-wideband (UWB) architecture as the basis for further development."
        />
        <div className="mt-8">
          <ButtonLink href={hrefFor('/technology')} variant="ghost">
            How it works →
          </ButtonLink>
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="journey-heading">
        <SectionHeading
          eyebrow="The engineering journey"
          title="From concept to simulator and firmware"
          description="Selected stages so far. Each stage is described in full on the Development page."
        />
        <ol className="mt-8 grid gap-3 text-graphite-200 sm:grid-cols-2">
          {journeyHighlights.map((item, index) => (
            <li
              key={item}
              className="flex items-center gap-3 rounded-sm border border-graphite-800 bg-graphite-900/60 px-4 py-3"
            >
              <span className="telemetry-label text-signal-cyan">
                {String(index + 1).padStart(2, '0')}
              </span>
              {item}
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <ButtonLink href={hrefFor('/development')} variant="ghost">
            Read the engineering journey →
          </ButtonLink>
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="experience-heading">
        <SectionHeading
          eyebrow="Experience PylonTrack"
          title="Try the simulator and watch the early videos"
          description="The interactive simulator is a public, conceptual demonstration using known simulated trajectories. The development videos show early stages of the work."
        />
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={hrefFor('/simulator')} variant="racing">
            Open the simulator
          </ButtonLink>
          <ButtonLink href={hrefFor('/media')} variant="secondary">
            Watch the videos
          </ButtonLink>
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="course-heading">
        <SectionHeading
          eyebrow="Course overview · conceptual"
          title="A ten-lap pylon course"
          description="Representative course geometry for the public demonstration. Distances are conceptual. Aircraft fly counterclockwise, making left turns only."
        />
        <dl className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-5">
          {courseFacts.map((fact) => (
            <div
              key={fact.label}
              className="rounded-sm border border-graphite-800 bg-graphite-900/60 p-4"
            >
              <dt className="telemetry-label text-graphite-400">{fact.label}</dt>
              <dd className="font-display mt-2 text-2xl font-bold text-graphite-50">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-10">
          <TechnicalPanel label="Course overview · conceptual">
            <CourseDiagram />
          </TechnicalPanel>
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="milestones-heading">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <SectionHeading
            id="milestones-heading"
            eyebrow="Physical bench testing"
            title="Current milestones"
            description={physicalUwbMilestone.status}
          />
          <div className="-ml-4 flex sm:ml-0">
            <ButtonLink href={hrefFor('/development')} variant="ghost">
              Full development dashboard →
            </ButtonLink>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {milestones
            .filter((milestone) => milestone.featured)
            .map((milestone) => (
              <MilestoneCard key={milestone.id} milestone={milestone} />
            ))}
        </div>
        <p className="mt-8 text-graphite-300">
          <span className="telemetry-label mr-3 text-signal-cyan">Next major milestone</span>
          {nextMajorMilestone}
        </p>
      </section>

      <section className={sectionBorder} aria-labelledby="support-heading">
        <SectionHeading
          eyebrow="Support the project"
          title="Help PylonTrack reach its SEK 30,000 goal"
          description="PylonTrack is supported through the ViBackar crowdfunding campaign."
        />
        <div className="mt-8">
          <ButtonLink href={externalLinks.fundraising.url} variant="racing">
            Support on ViBackar
          </ButtonLink>
        </div>
      </section>

      <section className={sectionBorder} aria-labelledby="principles-heading">
        <SectionHeading
          eyebrow="Principles"
          title="How this project is run"
          description="Public, clearly labelled and independent."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {projectInfo.principles.map((principle) => (
            <InfoCard
              key={principle.id}
              title={principle.title}
              icon={principleIcons[principle.icon]}
            >
              {principle.body}
            </InfoCard>
          ))}
        </div>
      </section>

      <section className={sectionClass}>
        <DisclaimerPanel>
          This is an experimental engineering initiative. Nothing on this site implies
          certification, competition approval or endorsement by any external organisation.
        </DisclaimerPanel>
      </section>
    </>
  );
}
