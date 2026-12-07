import type { Metadata } from 'next';
import { SpacesPage } from '@/components/public/pages/SpacesPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/banquet-spaces', data);
}

export default async function SpacesRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/banquet-spaces">
      <SpacesPage data={data} />
    </PublicShell>
  );
}
