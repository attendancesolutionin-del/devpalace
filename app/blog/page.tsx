import type { Metadata } from 'next';
import { BlogListPage } from '@/components/public/pages/BlogListPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const data = await getSiteData();
  return buildRouteMetadata('/blog', data);
}

export default async function BlogListRoute() {
  const data = await getSiteData();
  return (
    <PublicShell data={data} pathname="/blog">
      <BlogListPage data={data} />
    </PublicShell>
  );
}
