import { useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Button } from '../ui/Button';
import { TechnicalPanel } from '../ui/Panels';
import {
  CourseView,
  type CourseAircraftMarker,
  type CourseFlightPath,
  type CourseTrail,
} from './CourseView';
import { AircraftCard } from './AircraftCard';
import { TimingTable, type TimingRow } from './TimingTable';
import { PrintSheet, ResultsPanel, type PrintDocument } from './ResultsPanel';
import { DEFAULT_COURSE_OPTIONS, createCourse } from '../../simulator/geometry';
import {
  advanceAudio,
  initialAudioCursor,
  type AudioCursor,
  type AudioFeed,
} from '../../simulator/audio';
import { DEFAULT_VOLUME, createSoundPlayer, type SoundPlayer } from '../../simulator/sound';
import {
  createBrowserSpeechEngine,
  countdownWord,
  createSpeaker,
  speechStatusText,
  type Speaker,
} from '../../simulator/speech';
import {
  CUT_LEAD_MS,
  DEMO_LAP_COUNT,
  STARTER_JUMP_TARGET_MS,
  advanceSession,
  buildAircraftRace,
  createSession,
  courseForAircraft,
  heatEndMs,
  nextCutPlan,
  poseAt,
  signalsAt,
  startPreparation,
  starterJump,
  timingAt,
  turnPylonAt,
  trailAt,
  type AircraftSpec,
  type CutPlan,
  type SessionState,
} from '../../simulator/race';
import {
  DEFAULT_SCENARIO,
  createScenario,
  scenariosForMode,
  type ScenarioAircraft,
  type ScenarioId,
  type SimulatorMode,
} from '../../simulator/scenarios';
import { buildResults, buildResultsCsv } from '../../simulator/results';
import { formatCountdown, formatRaceClock } from '../../simulator/format';
import { simulatorAnalyticsEvent, trackEvent } from '../../lib/analytics';

const REFERENCE_COURSE = createCourse({ ...DEFAULT_COURSE_OPTIONS, raceLaps: DEMO_LAP_COUNT });
const AIRCRAFT_COLOURS = ['#22d3ee', '#fbbf24', '#e6ebf1'] as const;
const TRAIL_STEP_MS = 400;
const TRAIL_COUNT = 12;
const ZOOM_LEVELS = [1, 1.5, 2, 3] as const;
const ICON_SIZES = [
  { label: 'Small', value: 0.75 },
  { label: 'Medium', value: 1 },
  { label: 'Large', value: 1.5 },
] as const;
const MODE_LABELS: Record<SimulatorMode, string> = {
  training: 'Single-aircraft training',
  heat: 'Three-aircraft full heat',
};
const MAX_FRAME_MS = 250;

function colourFor(index: number): string {
  return AIRCRAFT_COLOURS[index % AIRCRAFT_COLOURS.length] ?? AIRCRAFT_COLOURS[0];
}

function statusMessage(session: SessionState, finishMs: number): string {
  switch (session.phase) {
    case 'ready':
      return 'Ready. Start the 60-second preparation countdown.';
    case 'preparing':
      return `Preparation countdown: ${String(Math.ceil(session.remainingMs / 1000))} seconds`;
    case 'racing':
      return `Race time ${formatRaceClock(session.raceMs)}`;
    case 'finished':
      return `Race complete at ${formatRaceClock(finishMs)}`;
  }
}

/**
 * Conceptual demonstration of the F3D course. Times, judging-plane crossings, cuts, signal
 * lamps and results all come from one geometry-driven race model. The animation only reads it.
 */
export function LiveSimulator() {
  const [mode, setMode] = useState<SimulatorMode>('training');
  const [scenarioId, setScenarioId] = useState<ScenarioId>(DEFAULT_SCENARIO.training);
  const [session, setSession] = useState<SessionState>(createSession);
  const [manualCuts, setManualCuts] = useState<readonly CutPlan[]>([]);
  const [soundOn, setSoundOn] = useState(true);
  const [volume, setVolume] = useState(Math.round(DEFAULT_VOLUME * 100));
  const [countdownSounds, setCountdownSounds] = useState(true);
  const [audioAircraftId, setAudioAircraftId] = useState('none');
  const [showTrails, setShowTrails] = useState(false);
  const [showJudging, setShowJudging] = useState(true);
  const [zoom, setZoom] = useState<(typeof ZOOM_LEVELS)[number]>(1);
  const [iconScale, setIconScale] = useState<number>(1);
  const [printDoc, setPrintDoc] = useState<PrintDocument | null>(null);
  const [player] = useState<SoundPlayer>(createSoundPlayer);
  const [speaker] = useState<Speaker>(() => createSpeaker(createBrowserSpeechEngine()));
  const cursorRef = useRef<AudioCursor>(initialAudioCursor());
  const previousPhase = useRef(session.phase);
  const phase = session.phase;

  useEffect(() => {
    const event = simulatorAnalyticsEvent(previousPhase.current, phase, mode);
    previousPhase.current = phase;
    if (event) trackEvent(event);
  }, [phase, mode]);

  const scenario = useMemo(() => createScenario(mode, scenarioId), [mode, scenarioId]);
  const activeScenario = scenariosForMode(mode).find((definition) => definition.id === scenarioId);

  const aircraft = useMemo<ScenarioAircraft[]>(
    () =>
      scenario.aircraft.map((entry) => {
        if (mode !== 'training' || manualCuts.length === 0) return entry;
        const spec: AircraftSpec = { ...entry.spec, cuts: [...entry.spec.cuts, ...manualCuts] };
        return { spec, course: courseForAircraft(spec), race: buildAircraftRace(spec) };
      }),
    [scenario, mode, manualCuts],
  );

  const finishMs = heatEndMs(aircraft.map((entry) => entry.race));
  const raceMs: number | null =
    session.phase === 'racing' || session.phase === 'finished' ? session.raceMs : null;
  const running = session.phase === 'preparing' || session.phase === 'racing';

  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, MAX_FRAME_MS);
      last = now;
      setSession((state) => advanceSession(state, delta, finishMs));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [running, finishMs]);

  const feed = useMemo<AudioFeed | null>(() => {
    if (mode === 'training') {
      const entry = aircraft[0];
      return entry ? { id: entry.spec.id, race: entry.race } : null;
    }
    const selected = aircraft.find((entry) => entry.spec.id === audioAircraftId);
    return selected ? { id: selected.spec.id, race: selected.race } : null;
  }, [mode, aircraft, audioAircraftId]);

  // Training Mode replaces the passage confirmation with the continuous turn tone below.
  useEffect(() => {
    const advance = advanceAudio(cursorRef.current, session, feed, {
      countdownSounds,
      passageCues: mode !== 'training',
    });
    cursorRef.current = advance.cursor;
    if (!soundOn) return;
    for (const event of advance.events) {
      if (event.cue === 'countdown') {
        const word = countdownWord(event.secondsLeft);
        if (word !== null && speaker.speak(word)) continue;
      }
      if (event.cue === 'start') speaker.speak('zero');
      player.play(event);
    }
  }, [session, feed, mode, soundOn, countdownSounds, player, speaker]);

  // Training Mode only. The tone is on while the aircraft is on the far side of a judging plane.
  // Cleanup stops it on mute, reset, mode change and unmount.
  const turnActive =
    mode === 'training' && soundOn && feed !== null && turnPylonAt(feed.race, raceMs) !== null;
  useEffect(() => {
    if (!turnActive) return undefined;
    player.startTurn();
    return () => {
      player.stopTurn();
    };
  }, [turnActive, player]);

  useEffect(() => {
    player.setVolume(volume / 100);
    speaker.setVolume(volume / 100);
  }, [player, speaker, volume]);

  useEffect(
    () => () => {
      speaker.cancel();
      player.close();
    },
    [player, speaker],
  );

  const resetRace = () => {
    speaker.cancel();
    setSession(createSession());
    setManualCuts([]);
    cursorRef.current = initialAudioCursor();
  };

  const changeMode = (next: SimulatorMode) => {
    setMode(next);
    setScenarioId(DEFAULT_SCENARIO[next]);
    setSoundOn(next === 'training');
    setAudioAircraftId('none');
    resetRace();
  };

  const changeScenario = (id: ScenarioId) => {
    setScenarioId(id);
    resetRace();
  };

  const startRace = () => {
    player.unlock();
    setSession((state) => startPreparation(state));
  };

  const trainingRace = aircraft[0]?.race;
  const manualPlan =
    mode === 'training' && trainingRace && session.phase === 'racing' && raceMs !== null
      ? nextCutPlan(trainingRace, raceMs, CUT_LEAD_MS)
      : null;

  const registerCut = () => {
    if (manualPlan) setManualCuts((previous) => [...previous, manualPlan]);
  };

  const finished = session.phase === 'finished';
  const results = useMemo(
    () => (finished ? buildResults(aircraft, finishMs) : []),
    [finished, aircraft, finishMs],
  );

  const printWith = (doc: PrintDocument) => {
    flushSync(() => {
      setPrintDoc(doc);
    });
    window.print();
    setPrintDoc(null);
  };

  const exportCsv = () => {
    const blob = new Blob([buildResultsCsv(results, scenario.laps)], {
      type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pylontrack-demo-${mode}-${scenarioId}.csv`;
    link.click();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
  };

  const rows: TimingRow[] = aircraft.map((entry) => ({
    id: entry.spec.id,
    label: entry.spec.label,
    timing: timingAt(entry.race, raceMs),
  }));

  const markers: CourseAircraftMarker[] = aircraft.map((entry, index) => ({
    id: entry.spec.id,
    label: entry.spec.label,
    pose: poseAt(entry.race, raceMs),
    colour: colourFor(index),
  }));

  const flightPaths: CourseFlightPath[] = aircraft.map((entry, index) => ({
    id: entry.spec.id,
    colour: colourFor(index),
    course: entry.course,
  }));

  const trails: CourseTrail[] | undefined = showTrails
    ? aircraft.map((entry, index) => ({
        id: entry.spec.id,
        colour: colourFor(index),
        poses: trailAt(entry.race, raceMs, TRAIL_STEP_MS, TRAIL_COUNT),
      }))
    : undefined;

  const preparing = session.phase === 'ready' || session.phase === 'preparing';
  const clockLabel = preparing ? 'Preparation countdown' : 'Heat clock';
  const clockText = preparing ? formatCountdown(session.remainingMs) : formatRaceClock(raceMs);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-md border border-graphite-700 bg-graphite-900/80 p-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <div role="group" aria-label="Simulator mode" className="flex flex-wrap gap-2">
            {(Object.keys(MODE_LABELS) as SimulatorMode[]).map((option) => (
              <Button
                key={option}
                variant={mode === option ? 'primary' : 'secondary'}
                onClick={() => {
                  changeMode(option);
                }}
              >
                {MODE_LABELS[option]}
              </Button>
            ))}
          </div>
          <div role="group" aria-label="Demonstration scenario" className="flex flex-wrap gap-2">
            {scenariosForMode(mode).map((definition) => (
              <Button
                key={definition.id}
                variant={scenarioId === definition.id ? 'primary' : 'ghost'}
                onClick={() => {
                  changeScenario(definition.id);
                }}
              >
                {definition.label}
              </Button>
            ))}
          </div>
        </div>
        {activeScenario ? (
          <p className="text-xs text-graphite-300">{activeScenario.description}</p>
        ) : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-3 border-t border-graphite-800 pt-3">
          <Button onClick={startRace} disabled={session.phase !== 'ready'}>
            Start 60 s preparation
          </Button>
          <Button
            variant="secondary"
            disabled={
              !(session.phase === 'preparing' && session.remainingMs > STARTER_JUMP_TARGET_MS)
            }
            onClick={() => {
              setSession((state) => starterJump(state));
            }}
          >
            Starter: jump to 10 s
          </Button>
          {mode === 'training' ? (
            <Button variant="secondary" disabled={manualPlan === null} onClick={registerCut}>
              Register simulated cut at next pylon
            </Button>
          ) : null}
          <Button variant="ghost" onClick={resetRace}>
            Reset
          </Button>
          <p role="status" aria-live="polite" className="font-mono text-sm text-graphite-100">
            {statusMessage(session, finishMs)}
          </p>
          <div className="flex flex-wrap items-center gap-4 text-sm text-graphite-100 xl:ml-auto">
            <label className="flex min-h-6 items-center gap-2">
              <input
                type="checkbox"
                checked={soundOn}
                onChange={(event) => {
                  if (event.target.checked) {
                    player.unlock();
                  } else {
                    speaker.cancel();
                  }
                  setSoundOn(event.target.checked);
                }}
              />
              Sound on
            </label>
            <label className="flex min-h-6 items-center gap-2">
              <span className="whitespace-nowrap">{`Volume ${String(volume)}%`}</span>
              <input
                type="range"
                className="h-6 w-28"
                min={0}
                max={100}
                value={volume}
                onChange={(event) => {
                  setVolume(Number(event.target.value));
                }}
              />
            </label>
          </div>
        </div>
        <details className="rounded border border-graphite-800 bg-graphite-950/60 px-4 py-3 text-sm text-graphite-100">
          <summary className="min-h-6 cursor-pointer py-1 font-mono text-xs uppercase tracking-widest text-signal-cyan">
            Audio settings and sound tests
          </summary>
          <div className="mt-4 flex flex-col gap-4">
            <label className="flex min-h-6 items-center gap-2">
              <input
                type="checkbox"
                checked={countdownSounds}
                onChange={(event) => {
                  setCountdownSounds(event.target.checked);
                }}
              />
              Countdown sounds
            </label>
            {mode === 'heat' ? (
              <label className="flex flex-col gap-1">
                <span>Audio for aircraft</span>
                <select
                  className="rounded border border-graphite-600 bg-graphite-900 p-2"
                  value={audioAircraftId}
                  onChange={(event) => {
                    setAudioAircraftId(event.target.value);
                  }}
                >
                  <option value="none">None</option>
                  {aircraft.map((entry) => (
                    <option key={entry.spec.id} value={entry.spec.id}>
                      {entry.spec.label}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="text-xs text-graphite-300">
                Following {aircraft[0]?.spec.label ?? 'the aircraft'}.
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              <Button
                variant="ghost"
                onClick={() => {
                  player.unlock();
                  if (!speaker.speak('ten')) player.play({ cue: 'countdown', secondsLeft: 10 });
                }}
              >
                Test countdown voice
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  player.unlock();
                  player.play({ cue: 'prep-start' });
                }}
              >
                Test preparation start
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  player.unlock();
                  player.play({ cue: 'passage', pylon: 1, lap: 1 });
                }}
              >
                Test passage
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  player.unlock();
                  player.play({ cue: 'cut', cutNumber: 1 });
                }}
              >
                Test single cut
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  player.unlock();
                  player.play({ cue: 'double-cut', cutNumber: 2 });
                }}
              >
                Test double cut
              </Button>
            </div>
            <p className="text-xs text-graphite-300">{speechStatusText(speaker.status())}</p>
            <p className="text-xs text-graphite-300">
              Browsers block sound until you interact with the page. Sound is generated in the
              browser and does not use the detection engine. The spoken countdown uses your system's
              English voice when one is available; otherwise a tone is used.
            </p>
          </div>
        </details>
      </div>

      <div className="flex flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,1fr)_24rem] xl:grid-rows-[auto_1fr] xl:items-start">
        <section
          aria-label="Race clock"
          className="order-1 rounded-[var(--radius-panel)] border border-graphite-700 bg-graphite-850 p-5 shadow-panel xl:order-none xl:col-start-2 xl:row-start-1"
        >
          <span className="font-mono text-[11px] uppercase tracking-widest text-graphite-300">
            {clockLabel}
          </span>
          <span
            aria-hidden="true"
            className="block font-mono text-5xl font-semibold text-status-progress"
          >
            {clockText}
          </span>
        </section>

        <div className="order-2 xl:order-none xl:col-span-1 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <TechnicalPanel label={`Course · ${MODE_LABELS[mode]}`}>
            <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-graphite-100">
              <label className="flex items-center gap-2">
                Zoom
                <select
                  aria-label="Zoom"
                  className="rounded border border-graphite-600 bg-graphite-900 p-1"
                  value={zoom}
                  onChange={(event) => {
                    setZoom(Number(event.target.value) as (typeof ZOOM_LEVELS)[number]);
                  }}
                >
                  {ZOOM_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {`${String(level)}×`}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2">
                Aircraft icon size
                <select
                  aria-label="Aircraft icon size"
                  className="rounded border border-graphite-600 bg-graphite-900 p-1"
                  value={iconScale}
                  onChange={(event) => {
                    setIconScale(Number(event.target.value));
                  }}
                >
                  {ICON_SIZES.map((size) => (
                    <option key={size.label} value={size.value}>
                      {size.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex min-h-6 items-center gap-2">
                <input
                  type="checkbox"
                  checked={showTrails}
                  onChange={(event) => {
                    setShowTrails(event.target.checked);
                  }}
                />
                Aircraft trails
              </label>
              <label className="flex min-h-6 items-center gap-2">
                <input
                  type="checkbox"
                  checked={showJudging}
                  onChange={(event) => {
                    setShowJudging(event.target.checked);
                  }}
                />
                Judging-plane overlay
              </label>
            </div>
            <div className="overflow-auto">
              <div style={{ width: `${String(zoom * 100)}%` }}>
                <CourseView
                  course={REFERENCE_COURSE}
                  flightPaths={flightPaths}
                  aircraft={markers}
                  trails={trails}
                  iconScale={iconScale}
                  showJudgingPlane={showJudging}
                  ariaLabel={`Simulated F3D course, ${MODE_LABELS[mode]}`}
                />
              </div>
            </div>
            <ul className="mt-4 grid gap-2 text-xs text-graphite-100 sm:grid-cols-3">
              {aircraft.map((entry, index) => (
                <li key={entry.spec.id} className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: colourFor(index) }}
                  />
                  <span>
                    {`${entry.spec.label} · ${String(entry.spec.speedKmh)} km/h · R${String(entry.spec.roundingRadiusM)} m · grid ${String(entry.spec.gridPosition)}`}
                  </span>
                </li>
              ))}
            </ul>
          </TechnicalPanel>
        </div>

        <div className="order-3 flex flex-col gap-4 xl:order-none xl:col-start-2 xl:row-start-2">
          {aircraft.map((entry, index) => (
            <AircraftCard
              key={entry.spec.id}
              label={entry.spec.label}
              colour={colourFor(index)}
              signals={signalsAt(entry.race, raceMs)}
              timing={rows[index]?.timing ?? timingAt(entry.race, raceMs)}
              totalLaps={scenario.laps}
            />
          ))}
        </div>

        <TechnicalPanel
          label="Detailed timing and lap history"
          className="order-4 xl:order-none xl:col-span-2"
        >
          <TimingTable rows={rows} totalLaps={scenario.laps} />
        </TechnicalPanel>

        {finished ? (
          <TechnicalPanel label="Heat results" className="order-5 xl:order-none xl:col-span-2">
            <ResultsPanel
              results={results}
              laps={scenario.laps}
              onPrintSlip={(result) => {
                printWith({ kind: 'slip', result, laps: scenario.laps });
              }}
              onPrintHeat={() => {
                printWith({
                  kind: 'heat',
                  results,
                  laps: scenario.laps,
                  scenarioLabel: activeScenario?.label ?? scenarioId,
                });
              }}
              onExportCsv={exportCsv}
            />
          </TechnicalPanel>
        ) : null}
      </div>

      {printDoc ? <PrintSheet document={printDoc} /> : null}
    </div>
  );
}
