import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { EventThemePage } from '@/components/public/pages/EventThemePage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';
import { getCanonicalEventPath, resolveDynamicEvent } from '@/lib/server/page-guards';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getSiteData();
  return buildRouteMetadata(`/events/${slug}`, data);
}

export default async function EventThemeRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getSiteData();
  const event = resolveDynamicEvent(data, slug);

  // Dedicated occasion pages are the only public URL for these celebrations.
  // Pre-launch we do not redirect legacy aliases; they return 404 instead.
  const canonicalPath = getCanonicalEventPath(event);
  if (canonicalPath !== `/events/${slug}`) {
    notFound();
  }

  return (
    <PublicShell data={data} pathname={`/events/${slug}`}>
      <EventThemePage data={data} slug={slug} />
    </PublicShell>
  );
}
