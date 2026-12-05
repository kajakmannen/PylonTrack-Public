export function OrbitalMark({
  className,
  alt = '',
  variant = 'white',
}: {
  className: string;
  alt?: string;
  variant?: 'white' | 'black';
}) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}branding/pylontrack-logo-${variant}.png`}
      width={1774}
      height={887}
      alt={alt}
      className={`h-auto ${className}`}
    />
  );
}
