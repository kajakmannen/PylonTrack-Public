/** Angled racing-red section divider. Purely decorative. */
export function RacingDivider({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`h-4 w-full overflow-hidden ${className}`}>
      <div className="h-full w-full origin-top-left bg-racing-red [clip-path:polygon(0_100%,100%_0,100%_100%)]" />
    </div>
  );
}
