import type { Metadata } from 'next';
import { ThankYouPage } from '@/components/public/pages/ThankYouPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/thank-you', data);
}

export default async function ThankYouRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/thank-you">
      <ThankYouPage heroMedia={data.media[0]} />
    </PublicShell>
  );
}
