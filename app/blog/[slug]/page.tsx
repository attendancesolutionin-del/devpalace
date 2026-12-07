import type { Metadata } from 'next';
import { BlogDetailPage } from '@/components/public/pages/BlogDetailPage';
import PublicShell from '@/components/public/layout/PublicShell';
import { buildRouteMetadata } from '@/lib/seo';
import { getSiteData } from '@/lib/server/site';
import { requireBlogPost } from '@/lib/server/page-guards';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getSiteData();
  return buildRouteMetadata(`/blog/${slug}`, data);
}

export default async function BlogDetailRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getSiteData();
  requireBlogPost(data, slug);
  return (
    <PublicShell data={data} pathname={`/blog/${slug}`}>
      <BlogDetailPage data={data} slug={slug} />
    </PublicShell>
  );
}
