import { useEffect, useRef, useState } from 'react';

export const colors = {
  background: '#0a1422',
  grid: '#25354a',
  ground: '#132338',
  ink: 'var(--color-graphite-100)',
  muted: 'var(--color-graphite-300)',
  cyan: 'var(--color-signal-cyan)',
  blue: '#a2c6ff',
  amber: '#ffca83',
};

export type Point = readonly [x: number, y: number];

export function move([x, y]: Point, [dx, dy]: Point, distance: number): Point {
  return [x + dx * distance, y + dy * distance];
}

export function usePlotWidth() {
  const ref = useRef<SVGSVGElement>(null);
  const [width, setWidth] = useState(400);

  useEffect(() => {
    const svg = ref.current;
    if (!svg || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry && entry.contentRect.width > 0) setWidth(entry.contentRect.width);
    });
    observer.observe(svg);
    return () => {
      observer.disconnect();
    };
  }, []);

  return { ref, width };
}
