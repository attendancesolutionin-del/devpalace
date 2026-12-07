import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/server/mediaStorage';

export const dynamic = 'force-dynamic';

/**
 * Read-only image relay for public Supabase Storage objects:
 *
 *   /media/<bucket-relative path>  →  Supabase Storage public object
 *
 * Serving photographs from this site's own origin lets Next.js optimise them
 * (responsive resizing + long-lived cache) even though the bucket host is not
 * listed in next.config, keeps the bucket URL private, and survives a format
 * change of the stored object. The local DATA_DIR handler at app/media/[filename]
 * takes precedence for same-name relative paths; this route only matches nested
 * keys.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  if (!isSupabaseConfigured()) return new Response('Not found', { status: 404 });
  const { path: segments } = await params;
  if (!segments || segments.length === 0) return new Response('Not found', { status: 404 });
  if (!segments.every((s) => /^[a-zA-Z0-9._-]+$/.test(s) && s !== '.' && s !== '..')) {
    return new Response('Invalid media path', { status: 400 });
  }

  const baseUrl = process.env.SUPABASE_URL!.trim().replace(/\/+$/, '');
  const bucket = process.env.SUPABASE_BUCKET!.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const objectPath = segments.join('/');

  const upstream = await fetch(`${baseUrl}/storage/v1/object/public/${bucket}/${objectPath}`, {
    headers: { apikey: key },
    signal: AbortSignal.timeout(20_000),
  }).catch(() => null);
  if (!upstream || !upstream.ok || !upstream.body) {
    return new Response('Not found', { status: upstream?.status === 404 ? 404 : 502 });
  }

  return new NextResponse(upstream.body, {
    headers: {
      'Content-Type': upstream.headers.get('content-type') || 'image/webp',
      // Content-addressed keys (UUID filenames) never change in place.
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
