import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FacilityItemSchema } from '@/lib/shared/schemas';
import { AuditRepository, FacilityRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await FacilityRepository.listAll());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = z.array(FacilityItemSchema).parse(await request.json());
    const saved = await FacilityRepository.saveAll(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'facilities.update',
      resourceType: 'facilities',
      resourceId: 'all',
      result: 'success',
      summary: `Saved ${saved.length} facility records`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
