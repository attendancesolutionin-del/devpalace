import { NextResponse } from 'next/server';
import { AuditRepository, BlogRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    await BlogRepository.deletePost(id);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'blog.delete',
      resourceType: 'blog',
      resourceId: id,
      result: 'success',
      summary: 'Deleted blog article',
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
