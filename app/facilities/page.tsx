import type { Metadata } from 'next';
import { FacilitiesPage } from '@/components/public/pages/FacilitiesPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/facilities', data);
}

export default async function FacilitiesRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/facilities">
      <FacilitiesPage data={data} />
    </PublicShell>
  );
}
