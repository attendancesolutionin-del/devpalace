import type { Metadata } from 'next';
import { KhorabarLocationPage } from '@/components/public/pages/LocationPages';
import PublicShell from '@/components/public/layout/PublicShell';
import { KHORABAR_GUIDE } from '@/lib/location-content';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata(KHORABAR_GUIDE.path, data);
}

export default async function KhorabarLocationRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname={KHORABAR_GUIDE.path}>
      <KhorabarLocationPage data={data} />
    </PublicShell>
  );
}
