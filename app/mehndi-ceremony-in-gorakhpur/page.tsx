import type { Metadata } from 'next';
import { EventThemePage } from '@/components/public/pages/EventThemePage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';
import { requireDedicatedEvent } from '@/lib/server/page-guards';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/mehndi-ceremony-in-gorakhpur', data);
}

export default async function DedicatedEventRoute() {
  const data = await getSiteData();
  requireDedicatedEvent(data, 'mehndi-ceremony-in-gorakhpur');
  return (
    <PublicShell data={data} pathname="/mehndi-ceremony-in-gorakhpur">
      <EventThemePage data={data} slug="mehndi-ceremony-in-gorakhpur" />
    </PublicShell>
  );
}
