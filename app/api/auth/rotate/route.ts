import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminSession, rotateOwnerPasscode } from '@/lib/server/auth';
import { AuditRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const schema = z.object({
      currentPasscode: z.string().min(1),
      newPasscode: z.string().min(8).max(120),
    });
    const { currentPasscode, newPasscode } = schema.parse(await request.json());
    await rotateOwnerPasscode(currentPasscode, newPasscode);
    const nextSession = await createAdminSession('owner');
    await AuditRepository.append({
      actor: auth.actor,
      action: 'auth.rotate',
      resourceType: 'admin',
      resourceId: 'credentials',
      result: 'success',
      summary: 'Owner passcode rotated and prior sessions revoked',
    });
    return NextResponse.json({ token: nextSession.token, expiresAt: nextSession.expiresAt });
  } catch (err) {
    return handleApiError(err);
  }
}
