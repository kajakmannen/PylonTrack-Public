export function OrbitalMark({ className, alt = '' }: { className: string; alt?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}branding/pylontrack-logo-white.png`}
      width={1774}
      height={887}
      alt={alt}
      className={`h-auto ${className}`}
    />
  );
}
