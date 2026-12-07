import { NextResponse } from 'next/server';
import { z } from 'zod';
import { TestimonialItemSchema } from '@/lib/shared/schemas';
import { AuditRepository, TestimonialRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await TestimonialRepository.listAll());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = z.array(TestimonialItemSchema).parse(await request.json());
    const saved = await TestimonialRepository.saveAll(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'testimonials.update',
      resourceType: 'testimonials',
      resourceId: 'all',
      result: 'success',
      summary: `Saved ${saved.length} testimonial records`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
