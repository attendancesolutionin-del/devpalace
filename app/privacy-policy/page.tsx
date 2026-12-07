import type { Metadata } from 'next';
import { LegalPage } from '@/components/public/pages/LegalPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/privacy-policy', data);
}

export default async function PrivacyPolicyRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/privacy-policy">
      <LegalPage data={data} type="privacy" />
    </PublicShell>
  );
}
