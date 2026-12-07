import type { Metadata } from 'next';
import { HomePage } from '@/components/public/pages/HomePage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/', data);
}

export default async function HomeRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/">
      <HomePage data={data} />
    </PublicShell>
  );
}
