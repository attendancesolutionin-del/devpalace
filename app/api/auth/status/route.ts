import { NextResponse } from 'next/server';
import {
  getEnvPasscode,
  isSetupRequired,
  validateAdminSession,
} from '@/lib/server/auth';
import { getBearerToken } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const setupRequired = await isSetupRequired();
  const session = await validateAdminSession(getBearerToken(request));
  return NextResponse.json({
    setupRequired,
    authenticated: Boolean(session),
    managedByEnv: Boolean(getEnvPasscode()),
  });
}
