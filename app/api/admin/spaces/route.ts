import { NextResponse } from 'next/server';
import { z } from 'zod';
import { VenueSpaceSchema } from '@/lib/shared/schemas';
import { AuditRepository, VenueRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await VenueRepository.listAll());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = z.array(VenueSpaceSchema).parse(await request.json());
    const saved = await VenueRepository.saveAll(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'spaces.update',
      resourceType: 'venues',
      resourceId: 'all',
      result: 'success',
      summary: `Saved ${saved.length} venue space records`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
