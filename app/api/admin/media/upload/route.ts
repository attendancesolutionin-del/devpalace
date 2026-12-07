import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { MediaCategorySchema, type MediaItem } from '@/lib/shared/schemas';
import { cleanMediaCaption } from '@/lib/shared/media';
import { AuditRepository, GalleryRepository } from '@/lib/server/jsonStore';
import { deleteStoredImage, storeUploadedImage } from '@/lib/server/mediaStorage';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const metaSchema = z.object({
  altText: z.string().trim().max(240).optional().default(''),
  caption: z.string().trim().max(240).optional().default(''),
  category: MediaCategorySchema.default('banquet-hall'),
  published: z.enum(['true', 'false']).optional().default('true'),
  featured: z.enum(['true', 'false']).optional().default('false'),
  isSamplePreview: z.enum(['true', 'false']).optional().default('false'),
  focalPointX: z.coerce.number().min(0).max(100).optional().default(50),
  focalPointY: z.coerce.number().min(0).max(100).optional().default(50),
  replaceId: z.string().max(120).optional().default(''),
});

function fallbackAltText(filename: string, category: string): string {
  const fromName = filename
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const readable = fromName && fromName.length >= 3 ? `${fromName} — ` : '';
  const label = category.replace(/-/g, ' ');
  return `${readable}Dev Palace ${label} photograph`.slice(0, 240);
}

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  const uploadedObjects: Array<{ provider: 'local' | 'supabase'; path: string }> = [];
  try {
    const form = await request.formData();
    const fileEntry = form.get('file');
    if (!(fileEntry instanceof File) || fileEntry.size === 0) {
      return NextResponse.json(
        { error: 'Please select an image file (JPEG, PNG, or WebP)' },
        { status: 400 },
      );
    }
    if (fileEntry.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File too large (max 10 MB)' }, { status: 400 });
    }

    const meta = metaSchema.parse(Object.fromEntries(form.entries()));
    const buffer = Buffer.from(await fileEntry.arrayBuffer());
    const stored = await storeUploadedImage(buffer, meta.category);
    uploadedObjects.push({ provider: stored.storageProvider, path: stored.storagePath });
    if (stored.thumbPath) {
      uploadedObjects.push({ provider: stored.storageProvider, path: stored.thumbPath });
    }

    const existing = await GalleryRepository.listAll();
    const replacing = meta.replaceId ? existing.find((m) => m.id === meta.replaceId) : undefined;
    const altText = meta.altText || replacing?.altText || fallbackAltText(fileEntry.name, meta.category);
    const now = new Date().toISOString();

    const item: MediaItem = {
      id: replacing?.id ?? `media_${crypto.randomUUID().slice(0, 10)}`,
      storageProvider: stored.storageProvider,
      storagePath: stored.storagePath,
      url: stored.url,
      thumbUrl: stored.thumbUrl,
      thumbPath: stored.thumbPath,
      altText,
      caption: cleanMediaCaption(meta.caption || replacing?.caption || ''),
      category: meta.category,
      mimeType: stored.mimeType,
      width: stored.width,
      height: stored.height,
      bytes: stored.bytes,
      focalPointX: meta.focalPointX,
      focalPointY: meta.focalPointY,
      published: replacing ? replacing.published : meta.published === 'true',
      featured: replacing ? replacing.featured : meta.featured === 'true',
      isSamplePreview: replacing
        ? replacing.isSamplePreview || meta.isSamplePreview === 'true'
        : meta.isSamplePreview === 'true',
      sortOrder: replacing?.sortOrder ?? existing.length + 1,
      uploadedAt: replacing?.uploadedAt ?? now,
      updatedAt: now,
      revision: (replacing?.revision ?? 0) + 1,
    };

    if (replacing) {
      // Same record, new bytes: keep the slot; concurrent edits bump the revision.
      await GalleryRepository.updateMetadata(replacing.id, {
        storageProvider: item.storageProvider,
        storagePath: item.storagePath,
        url: item.url,
        thumbUrl: item.thumbUrl,
        thumbPath: item.thumbPath,
        mimeType: item.mimeType,
        width: item.width,
        height: item.height,
        bytes: item.bytes,
        altText: item.altText,
        caption: item.caption,
        category: item.category,
        focalPointX: item.focalPointX,
        focalPointY: item.focalPointY,
      });
    } else {
      const saved = await GalleryRepository.addItem(item);
      item.sortOrder = saved.find((m) => m.id === item.id)?.sortOrder ?? item.sortOrder;
      item.revision = 1;
    }

    if (replacing && replacing.storageProvider !== 'asset' && replacing.storagePath !== stored.storagePath) {
      // The new record is already durable; a failed cleanup of the superseded
      // object must not turn a successful replacement into an error response.
      await deleteStoredImage(replacing.storageProvider, replacing.storagePath).catch((err) => {
        console.error('Superseded media cleanup failed:', err);
      });
      if (replacing.thumbPath) {
        await deleteStoredImage(replacing.storageProvider, replacing.thumbPath).catch((err) => {
          console.error('Superseded thumbnail cleanup failed:', err);
        });
      }
    }
    uploadedObjects.length = 0;

    await AuditRepository.append({
      actor: auth.actor,
      action: replacing ? 'media.replace' : 'media.upload',
      resourceType: 'media',
      resourceId: item.id,
      result: 'success',
      summary: `${replacing ? 'Replaced' : 'Uploaded'} photograph (${item.category}) via ${item.storageProvider}`,
    });
    return NextResponse.json(item, { status: replacing ? 200 : 201 });
  } catch (err) {
    for (const object of uploadedObjects) {
      await deleteStoredImage(object.provider, object.path).catch(() => undefined);
    }
    if (err instanceof Error && /^(sharp|Input file|premature)/i.test(err.message)) {
      return NextResponse.json(
        { error: 'That file could not be decoded as an image. Please re-export it as JPEG or WebP.' },
        { status: 400 },
      );
    }
    return handleApiError(err);
  }
}
