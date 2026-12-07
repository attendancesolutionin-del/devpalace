import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  claimInitialOwnerPasscode,
  createAdminSession,
} from '@/lib/server/auth';
import { AuditRepository } from '@/lib/server/jsonStore';
import { getClientIp, handleApiError } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`setup:${ip}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many setup attempts. Please wait 15 minutes.' },
        { status: 429 },
      );
    }
    const schema = z.object({
      passcode: z
        .string({ error: 'Passcode must be at least 8 characters' })
        .trim()
        .min(8, 'Passcode must be at least 8 characters')
        .max(120),
    });
    const { passcode } = schema.parse(await request.json());
    await claimInitialOwnerPasscode(passcode);
    const session = await createAdminSession('owner');
    await AuditRepository.append({
      actor: 'owner',
      action: 'auth.setup',
      resourceType: 'admin',
      resourceId: 'credentials',
      result: 'success',
      summary: 'Owner passcode claimed during initial setup',
    });
    return NextResponse.json(
      { token: session.token, expiresAt: session.expiresAt },
      { status: 201 },
    );
  } catch (err) {
    return handleApiError(err);
  }
}
