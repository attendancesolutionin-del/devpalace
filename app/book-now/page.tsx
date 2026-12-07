import type { Metadata } from 'next';
import { EnquiryPage } from '@/components/public/pages/EnquiryPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/book-now', data);
}

export default async function BookNowRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/book-now">
      <EnquiryPage data={data} mode="book-now" />
    </PublicShell>
  );
}
