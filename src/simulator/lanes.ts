const LANE_COLOURS = [
  { hex: '#EF3038', label: 'RED' },
  { hex: '#FFC928', label: 'YELLOW' },
  { hex: '#2879EF', label: 'BLUE' },
] as const;

export function laneColour(gridPosition: number) {
  return LANE_COLOURS[gridPosition - 1];
}
