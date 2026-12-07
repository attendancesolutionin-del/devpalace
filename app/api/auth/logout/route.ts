import { NextResponse } from 'next/server';
import { revokeAdminSession } from '@/lib/server/auth';
import { AuditRepository } from '@/lib/server/jsonStore';
import { getBearerToken, handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    await revokeAdminSession(getBearerToken(request));
    await AuditRepository.append({
      actor: auth.actor,
      action: 'auth.logout',
      resourceType: 'session',
      resourceId: '',
      result: 'success',
      summary: 'Owner signed out',
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
