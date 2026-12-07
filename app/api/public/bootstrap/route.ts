import { NextResponse } from 'next/server';
import { getSiteData } from '@/lib/server/site';

export const dynamic = 'force-dynamic';

// Public bootstrap DTO
export async function GET() {
  try {
    const data = await getSiteData();
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to load venue content' },
      { status: 400 },
    );
  }
}
