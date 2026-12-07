import type { Metadata } from 'next';
import { AboutPage } from '@/components/public/pages/AboutPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/about', data);
}

export default async function AboutRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/about">
      <AboutPage data={data} />
    </PublicShell>
  );
}
