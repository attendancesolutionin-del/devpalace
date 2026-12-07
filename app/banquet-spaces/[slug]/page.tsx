import type { Metadata } from 'next';
import { SpaceDetailPage } from '@/components/public/pages/SpaceDetailPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';
import { requireVenueSpace } from '@/lib/server/page-guards';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getSiteData();
  return buildRouteMetadata(`/banquet-spaces/${slug}`, data);
}

export default async function SpaceDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getSiteData();
  requireVenueSpace(data, slug);
  return (
    <PublicShell data={data} pathname={`/banquet-spaces/${slug}`}>
      <SpaceDetailPage data={data} slug={slug} />
    </PublicShell>
  );
}
