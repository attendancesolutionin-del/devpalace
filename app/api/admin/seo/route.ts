import { NextResponse } from 'next/server';
import { SeoSettingsSchema } from '@/lib/shared/schemas';
import { AuditRepository, SeoRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await SeoRepository.get());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = SeoSettingsSchema.parse(await request.json());
    const saved = await SeoRepository.update(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'seo.update',
      resourceType: 'seo',
      resourceId: 'settings',
      result: 'success',
      summary: `Updated SEO metadata and ${saved.redirects.length} redirect rules`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
