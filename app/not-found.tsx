import type { Metadata } from 'next';
import { Suspense } from 'react';
import { NotFoundPage } from '@/components/public/pages/NotFoundPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return { title: 'Page Not Found | DEV PALACE', robots: { index: false, follow: false } };
}

export default async function NotFound() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/404">
      <Suspense fallback={null}>
        <NotFoundPage heroMedia={data.media[0]} />
      </Suspense>
    </PublicShell>
  );
}
