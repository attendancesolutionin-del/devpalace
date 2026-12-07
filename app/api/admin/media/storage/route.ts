import { NextResponse } from 'next/server';
import { getSupabaseHealth } from '@/lib/server/mediaStorage';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    return NextResponse.json(await getSupabaseHealth());
  } catch (err) {
    return handleApiError(err);
  }
}
