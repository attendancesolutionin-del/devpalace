import { NextResponse } from 'next/server';
import { AuditRepository, BackupService } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    const result = await BackupService.restoreBackup(id);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'backup.restore',
      resourceType: 'backup',
      resourceId: result.restoredId,
      result: 'success',
      summary: `Restored backup (pre-restore safety archive: ${result.preRestoreBackupId})`,
    });
    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
