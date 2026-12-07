import { NextResponse } from 'next/server';
import { z } from 'zod';
import { PageContentSchema } from '@/lib/shared/schemas';
import { AuditRepository, GalleryRepository, PageRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  return NextResponse.json(await PageRepository.getPages());
}

export async function PUT(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const parsed = PageContentSchema.parse(await request.json());

    // Public-page photograph slots may only reference library photographs.
    const library = new Set((await GalleryRepository.listAll()).map((m) => m.id));
    const missing = [parsed.home.heroImageId, ...Object.values(parsed.images)].filter(
      (id) => id && !library.has(id),
    );
    if (missing.length > 0) {
      return NextResponse.json(
        { error: 'One of the selected photographs no longer exists in the media library.' },
        { status: 400 },
      );
    }

    const saved = await PageRepository.updatePages(parsed);
    await AuditRepository.append({
      actor: auth.actor,
      action: 'pages.update',
      resourceType: 'pages',
      resourceId: 'content',
      result: 'success',
      summary: 'Updated public page copy, section visibility and page photographs',
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}

const SlotSchema = z.enum(['galleryHeroImageId', 'aboutHeroImageId', 'aboutSecondaryImageId']);

/** Dedicated page-photograph endpoint used by the media library assign action. */
export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const body = (await request.json()) as { slot?: string; imageId?: string };
    const parsedSlot = SlotSchema.safeParse(body.slot);
    if (!parsedSlot.success) {
      return NextResponse.json({ error: 'Unknown page image slot' }, { status: 400 });
    }
    if (body.imageId) {
      const exists = await GalleryRepository.getById(body.imageId);
      if (!exists) return NextResponse.json({ error: 'Photograph not found' }, { status: 404 });
    }
    const saved = await PageRepository.setImageSlot(parsedSlot.data, body.imageId ?? '');
    await AuditRepository.append({
      actor: auth.actor,
      action: 'pages.image_slot',
      resourceType: 'pages',
      resourceId: parsedSlot.data,
      result: 'success',
      summary: body.imageId
        ? `Assigned photograph to ${parsedSlot.data}`
        : `Cleared ${parsedSlot.data}`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}
