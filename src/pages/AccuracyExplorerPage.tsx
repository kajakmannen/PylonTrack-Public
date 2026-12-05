import { useState } from 'react';
import { Info } from 'lucide-react';
import { defaultReceivers, estimate, getScenarioName, normalFlight } from '../accuracy/model';
import { CrossingResults, NormalComparison } from '../components/accuracy/CrossingResults';
import { FlightControls, systemAssumptions } from '../components/accuracy/FlightControls';
import { FlightDiagram } from '../components/accuracy/FlightDiagrams';
import { SignalGraph } from '../components/accuracy/SignalGraph';
import { trackEvent } from '../lib/analytics';

function valuesChanged<T extends object>(current: T, next: T) {
  return (Object.keys(current) as (keyof T)[]).some((key) => current[key] !== next[key]);
}

export function AccuracyExplorerPage() {
  const [flight, setFlight] = useState(normalFlight);
  const [receivers, setReceivers] = useState(defaultReceivers);
  const result = estimate(flight, receivers);
  const normal = estimate(normalFlight, receivers);
  const scenarioName = getScenarioName(flight);

  return (
    <>
      <header className="technical-grid border-b border-graphite-700">
        <div className="mx-auto max-w-[92rem] px-4 py-5 sm:px-6">
          <h1 className="font-display text-3xl leading-tight font-bold tracking-tight text-graphite-50 sm:text-4xl">
            Detection Accuracy Explorer
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-graphite-300">
            Explore how flight conditions affect where and when a crossing is estimated.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[92rem] px-4 pt-3 pb-10 sm:px-6">
        <p className="mb-3 flex items-start gap-2 rounded-md border border-graphite-700 bg-graphite-850 px-3 py-2 text-xs leading-relaxed text-graphite-300">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-status-experimental" />
          <span>
            <strong className="font-semibold text-graphite-100">Theoretical estimates.</strong>{' '}
            Results use assumed measurement characteristics and flight geometry. They have yet to be
            verified against PylonTrack hardware accuracy or detection probability.
          </span>
        </p>
        <div className="grid items-start gap-3 lg:grid-cols-[17.375rem_minmax(0,1fr)]">
          <div className="min-w-0 lg:sticky lg:top-[4.75rem] lg:max-h-[calc(100dvh-5.5rem)] lg:overflow-y-auto">
            <FlightControls
              flight={flight}
              receivers={receivers}
              scenarioName={scenarioName}
              onFlightChange={(next) => {
                if (valuesChanged(flight, next)) trackEvent('accuracy_explorer_interaction');
                setFlight(next);
              }}
              onReceiversChange={(next) => {
                if (valuesChanged(receivers, next)) trackEvent('accuracy_explorer_interaction');
                setReceivers(next);
              }}
              onReset={() => {
                if (
                  valuesChanged(flight, normalFlight) ||
                  valuesChanged(receivers, defaultReceivers)
                ) {
                  trackEvent('accuracy_explorer_interaction');
                }
                setFlight(normalFlight);
                setReceivers(defaultReceivers);
              }}
            />
          </div>

          <div className="@container min-w-0 space-y-3">
            <section aria-labelledby="crossing-geometry">
              <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id="crossing-geometry" className="font-display text-xl font-bold">
                  Crossing geometry
                </h2>
                <p className="text-xs text-graphite-300">Schematic views · not to scale</p>
              </div>
              <div className="grid gap-2.5 @min-[36rem]:grid-cols-2">
                <FlightDiagram view="top" flight={flight} receivers={receivers} />
                <FlightDiagram view="side" flight={flight} receivers={receivers} />
              </div>
            </section>

            <CrossingResults
              result={result}
              normal={normal}
              flight={flight}
              scenarioName={scenarioName}
            />

            <div className="grid gap-2.5 @min-[49rem]:grid-cols-[3fr_2fr]">
              <SignalGraph flight={flight} receivers={receivers} result={result} />
              <NormalComparison flight={flight} result={result} normal={normal} />
            </div>

            <details className="rounded-panel border border-graphite-600 bg-graphite-850 p-3">
              <summary className="cursor-pointer text-sm font-bold hover:text-signal-cyan">
                What does this demonstration tell us?
              </summary>
              <div className="mt-3 space-y-2 text-sm leading-relaxed text-graphite-300">
                <p>
                  The judging plane extends vertically. Aircraft altitude and lateral distance leave
                  the theoretical plane in the same place. Greater distance reduces the change in
                  radio timing per metre.
                </p>
                <p>
                  Shallow crossing angles and steep climbs or dives reduce the speed across the
                  plane. A short excursion to the far side can be difficult to detect even when the
                  theoretical crossing location is correct. The crossing itself occurs at the plane,
                  regardless of how far the aircraft travels beyond it.
                </p>
                <p>
                  Actual detection reliability depends on hardware performance, synchronization,
                  packet reception, sampling frequency, antenna orientation, multipath and software
                  algorithms. The model estimates local uncertainty around the crossing from the
                  assumed timing error.
                </p>
                <p>{systemAssumptions}</p>
              </div>
            </details>
          </div>
        </div>
      </div>
    </>
  );
}
