import type { MediaItem } from './schemas';

/** Drops the seed note that was baked into captions before the CMS existed. */
export function cleanMediaCaption(caption: string): string {
  return caption.replace(/\s*[(—-]\s*Illustrative venue preview[^)]*\)?$/i, '').trim();
}

/** Short, human label for image pickers across the public site and the CMS. */
export function mediaLabel(media: MediaItem): string {
  const text = cleanMediaCaption(media.caption) || media.altText;
  return text.length > 64 ? `${text.slice(0, 61).trimEnd()}…` : text;
}

/**
 * Maps a stored object URL onto this site's own origin.
 *
 * Photographs on Supabase Storage are relayed through `/media/...` so Next.js can
 * optimise them (responsive sizes, long-lived cache) instead of shipping the
 * full-size bucket file. Bundled `/images/...` assets and already-relayed paths are
 * returned untouched, which keeps the helper safe for any storage backend.
 */
export function mediaSrc(media: Pick<MediaItem, 'url' | 'storageProvider' | 'storagePath'>): string {
  if (media.storageProvider !== 'supabase' || !media.storagePath) return media.url;
  const segments = media.storagePath.split('/').filter(Boolean);
  if (segments.length === 0) return media.url;
  if (!segments.every((segment) => /^[a-zA-Z0-9._-]+$/.test(segment))) return media.url;
  return `/media/${segments.join('/')}`;
}

/** Same relay as {@link mediaSrc}, for the smaller card derivative. */
export function mediaThumbSrc(media: MediaItem): string {
  if (!media.thumbUrl) return mediaSrc(media);
  return mediaSrc({
    url: media.thumbUrl,
    storageProvider: media.storageProvider,
    storagePath: media.thumbPath || media.storagePath.replace(/(\.[a-z0-9]+)$/i, '-thumb$1'),
  });
}
