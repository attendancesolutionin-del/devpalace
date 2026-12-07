import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  checkRateLimit,
  createAdminSession,
  verifyOwnerPasscode,
} from '@/lib/server/auth';
import { AuditRepository } from '@/lib/server/jsonStore';
import { getClientIp, handleApiError } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000)) {
      return NextResponse.json(
        { error: 'Too many sign-in attempts. Please wait 15 minutes.' },
        { status: 429 },
      );
    }
    const schema = z.object({
      passcode: z
        .string({ error: 'Please enter your passcode' })
        .trim()
        .min(1, 'Please enter your passcode')
        .max(120),
    });
    const { passcode } = schema.parse(await request.json());
    const valid = await verifyOwnerPasscode(passcode);
    if (!valid) {
      await AuditRepository.append({
        actor: 'anonymous',
        action: 'auth.login',
        resourceType: 'session',
        resourceId: '',
        result: 'failure',
        summary: 'Invalid owner credentials submitted',
      });
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }
    const session = await createAdminSession('owner');
    await AuditRepository.append({
      actor: 'owner',
      action: 'auth.login',
      resourceType: 'session',
      resourceId: '',
      result: 'success',
      summary: 'Owner signed in to CMS',
    });
    return NextResponse.json({ token: session.token, expiresAt: session.expiresAt });
  } catch (err) {
    return handleApiError(err);
  }
}
