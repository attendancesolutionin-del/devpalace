import { NextResponse } from 'next/server';
import { MediaUpdateInputSchema, type MediaItem } from '@/lib/shared/schemas';
import { cleanMediaCaption } from '@/lib/shared/media';
import {
  AuditRepository,
  GalleryRepository,
  RevisionConflictError,
} from '@/lib/server/jsonStore';
import { deleteStoredImage } from '@/lib/server/mediaStorage';
import { collectMediaUsage, describeUsage, usageFor } from '@/lib/server/mediaUsage';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    const input = MediaUpdateInputSchema.parse(await request.json());
    const current = await GalleryRepository.getById(id);
    if (!current) return NextResponse.json({ error: 'Media item not found' }, { status: 404 });
    if (current.revision !== input.revision) throw new RevisionConflictError();

    const saved = await GalleryRepository.updateMetadata(id, {
      altText: input.altText,
      caption: cleanMediaCaption(input.caption),
      category: input.category,
      focalPointX: input.focalPointX,
      focalPointY: input.focalPointY,
      published: input.published,
      featured: input.featured,
      isSamplePreview: input.isSamplePreview,
      ...(typeof input.sortOrder === 'number' ? { sortOrder: input.sortOrder } : {}),
    });

    await AuditRepository.append({
      actor: auth.actor,
      action: 'media.update',
      resourceType: 'media',
      resourceId: saved.id,
      result: 'success',
      summary: `Updated photograph details (${saved.altText.slice(0, 40)})`,
    });
    return NextResponse.json(saved);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const { id } = await params;
    const target = await GalleryRepository.getById(id);
    if (!target) return NextResponse.json({ error: 'Media item not found' }, { status: 404 });

    const usages = usageFor(await collectMediaUsage(), id);
    if (usages.length > 0) {
      return NextResponse.json(
        {
          error: `This photograph is in use — ${describeUsage(usages)}. Choose another image for those slots first.`,
          usages,
        },
        { status: 409 },
      );
    }

    await GalleryRepository.deleteItems([id]);
    if (target.storageProvider !== 'asset') {
      // Storage cleanup is best-effort: the record is already gone, so a bucket
      // hiccup should not make the operator think the delete failed.
      await deleteStoredImage(target.storageProvider, target.storagePath).catch((err) =>
        console.error('Deleted media object cleanup failed:', err),
      );
      if (target.thumbPath) {
        await deleteStoredImage(target.storageProvider, target.thumbPath).catch((err) =>
          console.error('Deleted media thumbnail cleanup failed:', err),
        );
      }
    }
    await AuditRepository.append({
      actor: auth.actor,
      action: 'media.delete',
      resourceType: 'media',
      resourceId: id,
      result: 'success',
      summary: 'Removed an unreferenced photograph from the library',
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
