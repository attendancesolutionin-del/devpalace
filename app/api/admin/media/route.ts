import { NextResponse } from 'next/server';
import { AuditRepository, GalleryRepository } from '@/lib/server/jsonStore';
import { requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await GalleryRepository.listAll());
}
