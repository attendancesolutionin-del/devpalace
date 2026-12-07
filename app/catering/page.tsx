import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CateringPage } from '@/components/public/pages/CateringPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  if (!data.pages.catering.enabled) {
    return { robots: { index: false, follow: false } };
  }
  return buildRouteMetadata('/catering', data);
}

export default async function CateringRoute() {
  const data = await getSiteData();
  if (!data.pages.catering.enabled) {
    notFound();
  }
  return (
    <PublicShell data={data} pathname="/catering">
      <CateringPage data={data} />
    </PublicShell>
  );
}
