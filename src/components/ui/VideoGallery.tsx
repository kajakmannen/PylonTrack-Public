import { useState } from 'react';
import { Play } from 'lucide-react';
import { developmentVideos, type DevelopmentVideo } from '../../content/videos';

function VideoCard({ video }: { readonly video: DevelopmentVideo }) {
  const [loaded, setLoaded] = useState(false);
  const watchUrl = `https://www.youtube.com/watch?v=${video.id}`;

  return (
    <article className="flex flex-col gap-4">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-graphite-700 bg-graphite-900">
        {loaded ? (
          <iframe
            className="absolute inset-0 size-full"
            src={`https://www.youtube-nocookie.com/embed/${video.id}`}
            title={video.title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setLoaded(true);
            }}
            aria-label={`Load video from YouTube: ${video.title}`}
            className="group absolute inset-0 flex flex-col items-center justify-center gap-4 text-graphite-200 transition-colors hover:text-signal-cyan"
          >
            <span className="flex size-14 items-center justify-center rounded-full border border-signal-cyan/60 bg-graphite-950/70 transition-transform group-hover:scale-105">
              <Play aria-hidden="true" className="size-6 fill-signal-cyan text-signal-cyan" />
            </span>
            <span className="text-sm text-graphite-400">Load video from YouTube</span>
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg font-semibold text-graphite-50">{video.title}</h3>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-6 w-fit items-center text-sm font-medium text-signal-cyan underline-offset-4 hover:underline"
        >
          Watch on YouTube<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}

/**
 * Individually embedded videos. Each player loads only after the visitor clicks
 * its play button, and the direct YouTube link remains as a fallback.
 */
export function VideoGallery() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      {developmentVideos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
