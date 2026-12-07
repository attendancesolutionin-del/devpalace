import { NextResponse } from 'next/server';
import { ContactSettingsSchema } from '@/lib/shared/schemas';
import { AuditRepository, SettingsRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await SettingsRepository.getContact());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = ContactSettingsSchema.parse(await request.json());
    const saved = await SettingsRepository.updateContact(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'settings.contact.update',
      resourceType: 'settings',
      resourceId: 'contact',
      result: 'success',
      summary: 'Updated verified contact & social settings',
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
