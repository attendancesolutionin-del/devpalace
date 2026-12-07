import type { Metadata } from 'next';
import { EventThemePage } from '@/components/public/pages/EventThemePage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';
import { requireDedicatedEvent } from '@/lib/server/page-guards';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/haldi-ceremony-in-gorakhpur', data);
}

export default async function DedicatedEventRoute() {
  const data = await getSiteData();
  requireDedicatedEvent(data, 'haldi-ceremony-in-gorakhpur');
  return (
    <PublicShell data={data} pathname="/haldi-ceremony-in-gorakhpur">
      <EventThemePage data={data} slug="haldi-ceremony-in-gorakhpur" />
    </PublicShell>
  );
}
