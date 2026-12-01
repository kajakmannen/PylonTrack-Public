import { PageHeader } from '../components/ui/PageHeader';
import { VideoGallery } from '../components/ui/VideoGallery';
import { YouTubePlaylist } from '../components/ui/YouTubePlaylist';
import { SectionHeading } from '../components/ui/Typography';

const sectionClass = 'mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20';

export function MediaPage() {
  return (
    <>
      <PageHeader
        eyebrow="Videos"
        title="Project videos"
        description="Early simulator development videos, plus the complete PylonTrack YouTube playlist."
      />

      <section className={sectionClass} aria-labelledby="videos-heading">
        <SectionHeading id="videos-heading" eyebrow="Gallery" title="Simulator development" />
        <div className="mt-10">
          <VideoGallery />
        </div>
      </section>

      <section className={sectionClass} aria-labelledby="playlist-heading">
        <SectionHeading id="playlist-heading" eyebrow="Playlist" title="Complete playlist" />
        <div className="mt-10">
          <YouTubePlaylist />
        </div>
      </section>
    </>
  );
}
