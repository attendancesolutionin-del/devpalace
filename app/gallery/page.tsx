import type { Metadata } from 'next';
import { GalleryPage } from '@/components/public/pages/GalleryPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/gallery', data);
}

export default async function GalleryRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/gallery">
      <GalleryPage data={data} />
    </PublicShell>
  );
}
