import { NextResponse } from 'next/server';
import { z } from 'zod';
import { EnquiryStatusSchema } from '@/lib/shared/schemas';
import { AuditRepository, EnquiryRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const schema = z.object({
      status: EnquiryStatusSchema,
      internalNotes: z.string().max(2000),
      expectedRevision: z.number().int().nonnegative(),
    });
    const patch = schema.parse(await request.json());
    const { id } = await params;
    const updated = await EnquiryRepository.update(id, patch);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'enquiry.update',
      resourceType: 'enquiry',
      resourceId: id,
      result: 'success',
      summary: `Updated enquiry status to ${updated.status}`,
    });
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    await EnquiryRepository.delete(id);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'enquiry.delete',
      resourceType: 'enquiry',
      resourceId: id,
      result: 'success',
      summary: 'Removed enquiry record per retention policy',
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
