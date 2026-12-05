import { formatLapTime } from '../../simulator/format';
import type { CompletedLap } from '../../simulator/race';

export function LapTime({ lap }: { lap: CompletedLap | undefined }) {
  const time = formatLapTime(lap?.timeMs ?? null);
  if (!lap?.cutCount) return time;

  return (
    <span className="font-semibold whitespace-nowrap text-status-experimental print:text-black">
      {time} <span className="text-[10px]">CUT</span>
    </span>
  );
}
