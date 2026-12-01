import { useState } from 'react';
import { Play } from 'lucide-react';
import { externalLinks, youtubePlaylistId } from '../../content/links';
import { ExternalLink } from './ExternalLink';

const embedSrc = `https://www.youtube-nocookie.com/embed/videoseries?list=${youtubePlaylistId}`;

/**
 * Privacy-conscious playlist embed. The YouTube iframe is only inserted after
 * the visitor asks for it, so no third-party requests are made on page load.
 * The playlist is read live from YouTube, so new videos appear without code changes.
 */
export function YouTubePlaylist() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="flex flex-col gap-6">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-graphite-700 bg-graphite-900">
        {loaded ? (
          <iframe
            className="absolute inset-0 size-full"
            src={embedSrc}
            title="PylonTrack YouTube playlist"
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
            className="group absolute inset-0 flex flex-col items-center justify-center gap-4 text-graphite-200 transition-colors hover:text-signal-cyan"
          >
            <span className="flex size-16 items-center justify-center rounded-full border border-signal-cyan/60 bg-graphite-950/70 transition-transform group-hover:scale-105">
              <Play aria-hidden="true" className="size-7 fill-signal-cyan text-signal-cyan" />
            </span>
            <span className="font-display text-lg font-semibold">Load the PylonTrack playlist</span>
            <span className="max-w-xs text-center text-sm text-graphite-400">
              Videos are loaded from YouTube only when you choose to play them.
            </span>
          </button>
        )}
      </div>
      <ExternalLink link={externalLinks.youtubePlaylist} />
    </div>
  );
}
