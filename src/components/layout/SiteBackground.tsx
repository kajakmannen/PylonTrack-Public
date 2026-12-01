import backgroundUrl from '../../assets/pylontrack-hero.webp?url';

/**
 * Shared full-viewport artwork for public pages. It is fixed, so the content scrolls
 * over it. Cover sizing keeps the original proportions, and the object position keeps
 * the aircraft and pylons in frame. The fixed layer sits behind the content, which
 * is why the parent layout is a stacking context.
 */
export function SiteBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <img
        src={backgroundUrl}
        alt=""
        width={1774}
        height={887}
        decoding="async"
        fetchPriority="high"
        className="h-full w-full object-cover object-[30%_50%] md:object-[50%_50%]"
      />
      <div className="absolute inset-0 bg-linear-to-b from-graphite-950/45 via-transparent to-graphite-950/70" />
    </div>
  );
}
