import type { ExternalLinkConfig } from '../types/content';

/**
 * External links. An empty url means the link is not yet configured and is
 * rendered as a non-clickable "pending" marker. Set a full https URL to activate it.
 */
export const youtubePlaylistId = 'PLZU4ueMlE6r4';

export const externalLinks = {
  facebookGroup: {
    label: 'Swedish SPI Facebook group',
    url: 'https://www.facebook.com/groups/968882539789307',
  },
  youtubePlaylist: {
    label: 'Open the PylonTrack playlist on YouTube',
    url: `https://youtube.com/playlist?list=${youtubePlaylistId}`,
  },
  fundraising: {
    label: 'Support the project on ViBackar',
    url: 'https://vibackar.se/pylonflyg',
  },
  smff: {
    label: 'Swedish Model Aircraft Federation (SMFF)',
    url: 'https://www.modellflygforbund.se/',
  },
  faiCiamRules: {
    label: 'FAI Sporting Code, CIAM General Rules 2026 (PDF)',
    url: 'https://www.fai.org/sites/default/files/document/file/SC4_volume_CIAM_General_Rules_2026.pdf',
  },
  contact: { label: 'Contact', url: '' },
} satisfies Record<string, ExternalLinkConfig>;

export type ExternalLinkKey = keyof typeof externalLinks;
