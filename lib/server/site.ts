import { cache } from 'react';
import { ensureDataStoreInitialized, getPublicBootstrap } from './jsonStore';
import type { PublicSiteBootstrap } from '@/lib/shared/schemas';

/**
 * Per-request cached loader for the public site bootstrap. Reads directly from
 * the JSON store on the server (no HTTP round-trip), so every public page
 * renders fully server-side with fresh CMS content.
 */
export const getSiteData = cache(async (): Promise<PublicSiteBootstrap> => {
  await ensureDataStoreInitialized();
  return getPublicBootstrap();
});
