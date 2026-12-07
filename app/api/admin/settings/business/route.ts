import { NextResponse } from 'next/server';
import { BusinessSettingsSchema } from '@/lib/shared/schemas';
import { AuditRepository, SettingsRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await SettingsRepository.getBusiness());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = BusinessSettingsSchema.parse(await request.json());
    const saved = await SettingsRepository.updateBusiness(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'settings.business.update',
      resourceType: 'settings',
      resourceId: 'business',
      result: 'success',
      summary: 'Updated business profile settings',
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
