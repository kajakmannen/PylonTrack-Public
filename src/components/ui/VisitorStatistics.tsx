import { useEffect, useRef, useState } from 'react';
import { analyticsConfig } from '../../content/analytics';
import { analyticsAvailable, hasAnalyticsConsent, setAnalyticsConsent } from '../../lib/analytics';
import { loadVisitorSnapshot, type VisitorSnapshotResult } from '../../lib/visitorStatistics';
import { ExternalLink } from './ExternalLink';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  dateStyle: 'medium',
  timeZone: 'UTC',
});
const numberFormat = new Intl.NumberFormat('en-GB');

function dateLabel(date: string): string {
  return dateFormat.format(new Date(date));
}

function AnalyticsPreferences() {
  const [allowed, setAllowed] = useState(hasAnalyticsConsent);
  const notice = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const syncPreference = () => {
      setAllowed(hasAnalyticsConsent());
    };
    window.addEventListener('storage', syncPreference);
    return () => {
      window.removeEventListener('storage', syncPreference);
    };
  }, []);

  useEffect(() => {
    function openPrivacySection() {
      const section = new URLSearchParams(window.location.hash.split('?')[1]).get('section');
      const details = notice.current;
      if (section !== 'analytics-privacy' || !details) return;
      details.open = true;
      details.querySelector('summary')?.focus({ preventScroll: true });
      details.scrollIntoView();
    }

    openPrivacySection();
    window.addEventListener('hashchange', openPrivacySection);
    return () => {
      window.removeEventListener('hashchange', openPrivacySection);
    };
  }, []);

  function choose(granted: boolean) {
    setAnalyticsConsent(granted);
    setAllowed(hasAnalyticsConsent());
  }

  const optionClass =
    'inline-flex min-h-11 items-center rounded-md border border-graphite-600 px-3 text-xs font-semibold text-graphite-100 hover:border-signal-cyan';

  return (
    <details ref={notice} className="scroll-mt-20 text-sm text-graphite-300">
      <summary className="cursor-pointer font-semibold text-graphite-100 hover:text-signal-cyan">
        Analytics and privacy
      </summary>
      <div className="mt-3 space-y-3 text-xs leading-relaxed">
        <p>
          If you opt in, we use Umami Cloud to understand which pages and features people use. You
          can turn analytics off here at any time. Your browser can save your choice.
        </p>
        <p>
          We send page visits and selected actions. Umami uses your IP address and browser
          information to estimate unique visitors and countries for each reporting period. Umami
          stores analytics data in the EU for six months. Some processing can occur outside the EU.
        </p>
        {analyticsConfig.controllerName && analyticsConfig.privacyContact && (
          <p>
            Contact the data controller, {analyticsConfig.controllerName}, at{' '}
            {analyticsConfig.privacyContact} to ask about accessing, correcting or deleting your
            data. You can also complain to the Swedish Authority for Privacy Protection (IMY).
          </p>
        )}
        <div className="flex flex-wrap gap-x-4">
          <ExternalLink
            link={{
              label: 'How Umami counts visitors',
              url: 'https://docs.umami.is/docs/metric-definitions#visitor-identification',
            }}
          />
          <ExternalLink link={{ label: 'Umami privacy policy', url: 'https://umami.is/privacy' }} />
          <ExternalLink
            link={{ label: 'Umami data processing terms', url: 'https://umami.is/umami-dpa.pdf' }}
          />
        </div>
        {analyticsAvailable() ? (
          <>
            <p aria-live="polite">Analytics is {allowed ? 'on' : 'off'}.</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={optionClass}
                onClick={() => {
                  choose(true);
                }}
              >
                Allow analytics
              </button>
              <button
                type="button"
                className={optionClass}
                onClick={() => {
                  choose(false);
                }}
              >
                {allowed ? 'Turn off analytics' : 'Keep analytics off'}
              </button>
            </div>
          </>
        ) : (
          <p>Analytics is inactive on this page.</p>
        )}
      </div>
    </details>
  );
}

export function VisitorStatistics() {
  const [snapshot, setSnapshot] = useState<VisitorSnapshotResult>();

  useEffect(() => {
    let active = true;
    void loadVisitorSnapshot().then((report) => {
      if (active) setSnapshot(report);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section aria-labelledby="visitor-statistics" className="mx-auto max-w-6xl px-4 pb-6 sm:px-6">
      <div className="grid gap-4 rounded-panel border border-graphite-700 bg-graphite-900/80 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div>
          <h2 id="visitor-statistics" className="font-display text-sm font-bold text-graphite-100">
            Global Project Interest
          </h2>
          {snapshot && snapshot !== 'unavailable' ? (
            <>
              <dl className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
                <div>
                  <dt className="text-xs text-graphite-300">Estimated unique visitors</dt>
                  <dd className="font-display text-xl font-bold text-signal-cyan tabular-nums">
                    {numberFormat.format(snapshot.estimatedVisitors)}
                  </dd>
                </div>
                {snapshot.countriesReached !== undefined && (
                  <div>
                    <dt className="text-xs text-graphite-300">Countries reached</dt>
                    <dd className="font-display text-xl font-bold text-signal-cyan tabular-nums">
                      {numberFormat.format(snapshot.countriesReached)}
                    </dd>
                  </div>
                )}
              </dl>
              <p className="mt-2 text-xs text-graphite-300">
                Reported period {dateLabel(snapshot.periodStart)} to {dateLabel(snapshot.periodEnd)}
                {' UTC · Collection began '}
                <time dateTime={snapshot.collectionStarted}>
                  {dateLabel(snapshot.collectionStarted)}
                </time>
                {' · Snapshot dated '}
                <time dateTime={snapshot.snapshotDate}>{dateLabel(snapshot.snapshotDate)}</time>
              </p>
              <p className="mt-1 text-xs text-graphite-300">
                Umami estimates distinct sessions for visitors who opt in during the reported
                period. Country totals include locations Umami could identify.
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-graphite-300" aria-live="polite">
              {snapshot === undefined
                ? 'Loading visitor statistics…'
                : snapshot === 'unavailable'
                  ? 'Visitor statistics unavailable.'
                  : 'Visitor statistics will appear once the first reporting period is complete.'}
            </p>
          )}
        </div>
        <AnalyticsPreferences />
      </div>
    </section>
  );
}
