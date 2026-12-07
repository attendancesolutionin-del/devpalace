import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Health endpoint (zero secrets or paths)
export async function GET() {
  return NextResponse.json({ ok: true, service: 'dev-palace-web' });
}
