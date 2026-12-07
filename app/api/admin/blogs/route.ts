import { NextResponse } from 'next/server';
import { BlogPostSchema } from '@/lib/shared/schemas';
import { AuditRepository, BlogRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await BlogRepository.listAll());
}

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = BlogPostSchema.parse(await request.json());
    const saved = await BlogRepository.upsertPost(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'blog.upsert',
      resourceType: 'blog',
      resourceId: parsed.id,
      result: 'success',
      summary: `${parsed.published ? 'Published' : 'Saved draft'} article "${parsed.title.slice(0, 50)}"`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
