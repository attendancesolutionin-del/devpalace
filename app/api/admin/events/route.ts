import { NextResponse } from 'next/server';
import { z } from 'zod';
import { EventOfferingSchema } from '@/lib/shared/schemas';
import { AuditRepository, EventRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await EventRepository.listAll());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = z.array(EventOfferingSchema).parse(await request.json());
    const saved = await EventRepository.saveAll(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'events.update',
      resourceType: 'events',
      resourceId: 'all',
      result: 'success',
      summary: `Saved ${saved.length} event offerings`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
