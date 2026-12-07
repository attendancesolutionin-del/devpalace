import { NextResponse } from 'next/server';
import { z } from 'zod';
import { FaqItemSchema } from '@/lib/shared/schemas';
import { AuditRepository, FaqRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await FaqRepository.listAll());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = z.array(FaqItemSchema).parse(await request.json());
    const saved = await FaqRepository.saveAll(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'faqs.update',
      resourceType: 'faqs',
      resourceId: 'all',
      result: 'success',
      summary: `Saved ${saved.length} FAQ records`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
