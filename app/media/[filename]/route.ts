import fs from 'node:fs';
import path from 'node:path';
import { resolveSafeDataPath } from '@/lib/server/jsonStore';

export const dynamic = 'force-dynamic';

const CONTENT_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
};

// Serve persistent uploaded local media securely
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  try {
    const { filename: rawName } = await params;
    if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
      return new Response('Invalid media filename', { status: 400 });
    }
    const mediaRoot = resolveSafeDataPath('media');
    const fullPath = path.resolve(mediaRoot, rawName);
    if (!fullPath.startsWith(mediaRoot + path.sep) && fullPath !== mediaRoot) {
      return new Response('Forbidden', { status: 403 });
    }
    if (!fs.existsSync(fullPath)) {
      return new Response('Not found', { status: 404 });
    }
    const buffer = await fs.promises.readFile(fullPath);
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': CONTENT_TYPES[path.extname(rawName).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
