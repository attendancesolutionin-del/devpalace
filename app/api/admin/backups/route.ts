import { NextResponse } from 'next/server';
import { AuditRepository, BackupService } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await BackupService.listBackups());
}

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const created = await BackupService.createBackup('manual');
    await AuditRepository.append({
      actor: auth.actor,
      action: 'backup.create',
      resourceType: 'backup',
      resourceId: created.id,
      result: 'success',
      summary: 'Created full manual JSON snapshot backup',
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
