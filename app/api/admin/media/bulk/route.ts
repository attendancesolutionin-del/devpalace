import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AuditRepository, GalleryRepository } from '@/lib/server/jsonStore';
import type { MediaItem } from '@/lib/shared/schemas';
import { deleteStoredImage } from '@/lib/server/mediaStorage';
import { collectMediaUsage, describeUsage, type MediaUsage } from '@/lib/server/mediaUsage';
import { handleApiError, requireAdminActor, jsonError } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

const BulkSchema = z.object({
  action: z.enum(['publish', 'hide', 'feature', 'unfeature', 'delete']),
  ids: z.array(z.string().min(1)).min(1).max(200),
});

export async function POST(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const input = BulkSchema.parse(await request.json());
    const all = await GalleryRepository.listAll();
    const selected = all.filter((m) => input.ids.includes(m.id));
    if (selected.length === 0) return jsonError('No matching photographs found.', 404);

    if (input.action === 'delete') {
      const usage = await collectMediaUsage();
      const blocked: Array<{ id: string; usages: MediaUsage[] }> = [];
      for (const item of selected) {
        const usages = usage[item.id] ?? [];
        if (usages.length > 0) blocked.push({ id: item.id, usages });
      }
      if (blocked.length > 0) {
        const first = blocked[0];
        return NextResponse.json(
          {
            error: `${blocked.length} photograph(s) are in use — ${describeUsage(first.usages)}. Reassign those slots first.`,
            blocked,
          },
          { status: 409 },
        );
      }
      await GalleryRepository.deleteItems(selected.map((m) => m.id));
      await Promise.allSettled(
        selected.map(async (item) => {
          if (item.storageProvider === 'asset') return;
          await deleteStoredImage(item.storageProvider, item.storagePath);
          if (item.thumbPath) await deleteStoredImage(item.storageProvider, item.thumbPath);
        }),
      );
    } else {
      const patch: Partial<MediaItem> =
        input.action === 'publish'
          ? { published: true }
          : input.action === 'hide'
            ? { published: false }
            : input.action === 'feature'
              ? { featured: true }
              : { featured: false };
      await GalleryRepository.mutateAll((cur) =>
        cur.map((item) =>
          input.ids.includes(item.id)
            ? { ...item, ...patch, revision: item.revision + 1, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
    }

    await AuditRepository.append({
      actor: auth.actor,
      action: `media.bulk.${input.action}`,
      resourceType: 'media',
      resourceId: input.ids.join(',').slice(0, 120),
      result: 'success',
      summary: `${input.action} applied to ${selected.length} photograph(s)`,
    });
    return NextResponse.json({ ok: true, affected: selected.length });
  } catch (err) {
    return handleApiError(err);
  }
}
