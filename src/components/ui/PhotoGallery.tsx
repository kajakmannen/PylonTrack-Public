import { useEffect, useRef, useState } from 'react';
import type { ProjectPhoto } from '../../types/content';

export function PhotoGallery({ photos }: { photos: readonly ProjectPhoto[] }) {
  const [selected, setSelected] = useState<ProjectPhoto | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const singlePhoto = photos.length === 1;
  const thumbnailSizes = singlePhoto
    ? '(min-width: 40rem) 166px, 142px'
    : '(min-width: 48rem) 168px, (min-width: 40rem) 25vw, (min-width: 26rem) 170px, 45vw';

  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
  }, [selected]);

  return (
    <>
      <div
        className={
          singlePhoto
            ? 'w-36 max-w-full shrink-0 sm:w-[10.5rem]'
            : 'grid max-w-[22rem] grid-cols-2 gap-2 sm:max-w-[44rem] sm:grid-cols-4'
        }
      >
        {photos.map((photo) => (
          <figure key={photo.src}>
            <button
              type="button"
              aria-label={`Enlarge image. ${photo.alt}`}
              aria-haspopup="dialog"
              onClick={(event) => {
                opener.current = event.currentTarget;
                setSelected(photo);
              }}
              className="relative block w-full cursor-zoom-in overflow-hidden rounded-panel border border-graphite-700 bg-graphite-950"
            >
              <img
                src={photo.previews.at(-1)?.src ?? photo.src}
                srcSet={photo.previews
                  .map(({ src, width }) => `${src} ${String(width)}w`)
                  .join(', ')}
                sizes={thumbnailSizes}
                width={photo.width}
                height={photo.height}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
              <span
                aria-hidden="true"
                className="absolute right-1 bottom-1 rounded-sm bg-graphite-950/80 px-1.5 py-0.5 text-[0.625rem] leading-normal text-graphite-50"
              >
                Enlarge
              </span>
            </button>
            <figcaption className="mt-1 text-xs leading-snug text-graphite-300">
              {photo.caption}
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label={selected?.caption}
        onClose={() => {
          setSelected(null);
          opener.current?.focus();
        }}
        className="fixed inset-0 m-auto max-h-[92dvh] w-11/12 max-w-6xl overflow-auto rounded-panel border border-graphite-600 bg-graphite-950 p-3 text-graphite-50 backdrop:bg-black/85 sm:p-4"
      >
        {selected ? (
          <figure>
            <div className="mb-2 flex justify-end">
              <button
                type="button"
                onClick={() => dialog.current?.close()}
                className="inline-flex min-h-11 items-center rounded-sm px-3 text-sm hover:bg-graphite-800"
              >
                Close
              </button>
            </div>
            <img
              src={selected.src}
              width={selected.width}
              height={selected.height}
              alt={selected.alt}
              className="max-h-[70dvh] w-full object-contain"
            />
            <figcaption className="mt-2 text-sm text-graphite-300">{selected.caption}</figcaption>
            <a
              href={selected.src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-sm font-medium text-signal-cyan underline-offset-4 hover:underline"
            >
              Open full-size image (opens in a new tab)
            </a>
          </figure>
        ) : null}
      </dialog>
    </>
  );
}
