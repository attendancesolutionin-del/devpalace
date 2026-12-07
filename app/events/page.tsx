import type { Metadata } from 'next';
import { EventsPage } from '@/components/public/pages/EventsPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/events', data);
}

export default async function EventsRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/events">
      <EventsPage data={data} />
    </PublicShell>
  );
}
