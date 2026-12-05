import { laneColour } from '../../simulator/lanes';

export function LaneDot({
  gridPosition,
  className = 'size-2',
}: {
  gridPosition: number;
  className?: string;
}) {
  const colour = laneColour(gridPosition);
  if (!colour) return null;
  return (
    <span
      aria-hidden="true"
      title={`Lane ${String(gridPosition)} · ${colour.label}`}
      className={`inline-block shrink-0 rounded-full align-middle ${className}`}
      style={{ backgroundColor: colour.hex }}
    />
  );
}
