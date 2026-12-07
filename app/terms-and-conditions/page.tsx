import type { Metadata } from 'next';
import { LegalPage } from '@/components/public/pages/LegalPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/terms-and-conditions', data);
}

export default async function TermsRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/terms-and-conditions">
      <LegalPage data={data} type="terms" />
    </PublicShell>
  );
}
