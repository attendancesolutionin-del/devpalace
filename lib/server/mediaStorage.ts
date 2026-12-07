import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { resolveSafeDataPath } from './jsonStore';

type ImageFormat = 'jpeg' | 'png' | 'webp';

interface ImageSignature {
  mime: string;
  ext: string;
  format: ImageFormat;
  check: (buf: Buffer) => boolean;
}

const ALLOWED_SIGNATURES: ImageSignature[] = [
  {
    mime: 'image/jpeg',
    ext: '.jpg',
    format: 'jpeg',
    check: (buf) => buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff,
  },
  {
    mime: 'image/png',
    ext: '.png',
    format: 'png',
    check: (buf) =>
      buf.length > 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47,
  },
  {
    mime: 'image/webp',
    ext: '.webp',
    format: 'webp',
    check: (buf) =>
      buf.length > 12 &&
      buf.toString('ascii', 0, 4) === 'RIFF' &&
      buf.toString('ascii', 8, 12) === 'WEBP',
  },
];

/** Full-width render target. Larger uploads are downscaled before storage. */
const DISPLAY_MAX_EDGE = 2400;
/** Card/thumbnail render target used by thumbUrl and the admin library grid. */
export const THUMB_MAX_EDGE = 720;
const WEBP_QUALITY = 82;
const WEBP_EFFORT = 4;

export interface OptimizedImage {
  buffer: Buffer;
  mimeType: string;
  ext: string;
  width: number;
  height: number;
}

export interface StoredMediaResult {
  storageProvider: 'local' | 'supabase';
  storagePath: string;
  url: string;
  thumbPath: string;
  thumbUrl: string;
  mimeType: string;
  bytes: number;
  width: number;
  height: number;
}

let sharpCapability: Promise<boolean> | null = null;

/**
 * Sharp ships as an optional Next.js dependency. When the platform binary is
 * missing we fall back to header inspection so uploads never hard-fail.
 */
export function isImagePipelineAvailable(): Promise<boolean> {
  sharpCapability ??= (sharp.versions ? Promise.resolve(true) : Promise.resolve(false)).catch(
    () => false,
  );
  return sharpCapability;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() &&
      process.env.SUPABASE_BUCKET?.trim(),
  );
}

function supabaseConfig(): { baseUrl: string; key: string; bucket: string } {
  return {
    baseUrl: process.env.SUPABASE_URL!.trim().replace(/\/+$/, ''),
    key: process.env.SUPABASE_SERVICE_ROLE_KEY!.trim(),
    bucket: process.env.SUPABASE_BUCKET!.trim(),
  };
}

export function detectImageType(buffer: Buffer): { mime: string; ext: string; format: ImageFormat } | null {
  for (const sig of ALLOWED_SIGNATURES) {
    if (sig.check(buffer)) return { mime: sig.mime, ext: sig.ext, format: sig.format };
  }
  return null;
}

function clampEdge(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxEdge) return { width, height };
  const scale = maxEdge / longest;
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function guessDimensions(format: ImageFormat, buffer: Buffer): { width: number; height: number } {
  try {
    if (format === 'png' && buffer.length > 24) {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    if (format === 'jpeg') {
      let offset = 2;
      while (offset < buffer.length - 9) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);
        const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
        if (isSof) {
          return {
            width: buffer.readUInt16BE(offset + 7),
            height: buffer.readUInt16BE(offset + 5),
          };
        }
        offset += 2 + length;
      }
    }
  } catch {
    // Fall through to the safe default below.
  }
  return { width: 1600, height: 1200 };
}

/**
 * Decodes the upload, applies EXIF orientation, caps the display edge at
 * 2400px and re-encodes to WebP (transparency preserved). Undecodable files
 * raise so the caller can reject the upload.
 */
export async function optimizeUploadedImage(
  buffer: Buffer,
  signal: { format: ImageFormat; mime: string; ext: string },
): Promise<OptimizedImage> {
  if (!(await isImagePipelineAvailable())) {
    const dimensions = guessDimensions(signal.format, buffer);
    return { buffer, mimeType: signal.mime, ext: signal.ext, ...dimensions };
  }

  const pipeline = sharp(buffer, { failOn: 'error', limitInputPixels: 80_000_000 }).rotate();
  const metadata = await pipeline.metadata();
  // metadata.width/height ignore EXIF orientation, while the resize below runs
  // after .rotate(). Use the oriented dimensions so portrait phone photos keep
  // their full 2400px edge instead of being scaled down twice.
  const sourceWidth = metadata.autoOrient?.width ?? metadata.width;
  const sourceHeight = metadata.autoOrient?.height ?? metadata.height;
  if (!sourceWidth || !sourceHeight) {
    throw new Error('The selected file is not a readable image.');
  }
  const target = clampEdge(sourceWidth, sourceHeight, DISPLAY_MAX_EDGE);

  const { data, info } = await pipeline
    .resize({
      width: target.width,
      height: target.height,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY, effort: WEBP_EFFORT })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    mimeType: 'image/webp',
    ext: '.webp',
    width: info.width,
    height: info.height,
  };
}

/** Builds the card-sized WebP derivative for the gallery grid. */
export async function buildThumbnail(source: Buffer): Promise<OptimizedImage> {
  const { data, info } = await sharp(source, { failOn: 'error', limitInputPixels: 80_000_000 })
    .rotate()
    .resize({ width: THUMB_MAX_EDGE, height: THUMB_MAX_EDGE, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 74, effort: WEBP_EFFORT })
    .toBuffer({ resolveWithObject: true });
  return { buffer: data, mimeType: 'image/webp', ext: '.webp', width: info.width, height: info.height };
}

async function uploadObject(objectPath: string, body: Buffer, contentType: string): Promise<void> {
  const { baseUrl, key, bucket } = supabaseConfig();
  const res = await fetch(`${baseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      'Content-Type': contentType,
      // Derivatives are content-addressed (UUID filename) so the CDN can keep
      // them for a year.
      'cache-control': 'public, max-age=31536000, immutable',
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(
      `Supabase Storage upload failed (${res.status})${detail ? `: ${detail.slice(0, 160)}` : ''}`,
    );
  }
}

function storagePrefix(category: string): string {
  return category.replace(/[^a-z0-9-]/gi, '-').toLowerCase() || 'general';
}

/**
 * Stores the optimized photograph plus a WebP thumbnail and returns both
 * public URLs. Supabase Storage is used whenever it is configured; the
 * persistent DATA_DIR/media folder is the offline fallback.
 */
export async function storeUploadedImage(
  rawBuffer: Buffer,
  category: string,
): Promise<StoredMediaResult> {
  const detected = detectImageType(rawBuffer);
  if (!detected) {
    throw new Error('Only JPEG, PNG, and WebP photographs are permitted (SVG is blocked)');
  }
  const optimized = await optimizeUploadedImage(rawBuffer, detected);
  const thumb = await buildThumbnail(optimized.buffer)
    .then((t) => t.buffer)
    .catch(() => null);

  const id = crypto.randomUUID();
  const filename = `${id}${optimized.ext}`;
  const thumbName = `${id}-thumb.webp`;
  const safeCat = storagePrefix(category);

  if (isSupabaseConfigured()) {
    const { baseUrl, bucket } = supabaseConfig();
    const objectPath = `gallery/${safeCat}/${filename}`;
    const thumbPath = `gallery/${safeCat}/${thumbName}`;

    await uploadObject(objectPath, optimized.buffer, optimized.mimeType);
    let storedThumbPath = '';
    if (thumb) {
      try {
        await uploadObject(thumbPath, thumb, 'image/webp');
        storedThumbPath = thumbPath;
      } catch {
        // Never keep a half-stored photograph.
        await deleteStoredImage('supabase', objectPath);
        throw new Error('Supabase Storage rejected the thumbnail derivative.');
      }
    }

    return {
      storageProvider: 'supabase',
      storagePath: objectPath,
      url: `${baseUrl}/storage/v1/object/public/${bucket}/${objectPath}`,
      thumbPath: storedThumbPath,
      thumbUrl: storedThumbPath ? `${baseUrl}/storage/v1/object/public/${bucket}/${storedThumbPath}` : '',
      mimeType: optimized.mimeType,
      bytes: optimized.buffer.length,
      width: optimized.width,
      height: optimized.height,
    };
  }

  const relFile = `media/${safeCat}-${filename}`;
  const relThumb = `media/${safeCat}-${thumbName}`;
  const fullPath = resolveSafeDataPath(relFile);
  await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.promises.writeFile(fullPath, optimized.buffer);
  let storedThumb = '';
  if (thumb) {
    try {
      await fs.promises.writeFile(resolveSafeDataPath(relThumb), thumb);
      storedThumb = relThumb;
    } catch (err) {
      // Never leave the full-size file orphaned when its derivative fails.
      await fs.promises.unlink(fullPath).catch(() => undefined);
      throw err;
    }
  }

  return {
    storageProvider: 'local',
    storagePath: relFile,
    url: `/media/${path.basename(relFile)}`,
    thumbPath: storedThumb,
    thumbUrl: storedThumb ? `/media/${path.basename(storedThumb)}` : '',
    mimeType: optimized.mimeType,
    bytes: optimized.buffer.length,
    width: optimized.width,
    height: optimized.height,
  };
}

/**
 * Removes a stored object. Asset (/images/...) records are static build files
 * and are never touched; missing keys are treated as already deleted.
 */
export async function deleteStoredImage(
  storageProvider: 'asset' | 'local' | 'supabase',
  storagePath: string,
): Promise<void> {
  if (storageProvider === 'asset' || !storagePath) return;

  if (storageProvider === 'supabase') {
    if (!isSupabaseConfigured()) return;
    const { baseUrl, key, bucket } = supabaseConfig();
    await fetch(`${baseUrl}/storage/v1/object/${bucket}/${storagePath}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${key}`, apikey: key },
      signal: AbortSignal.timeout(20_000),
    }).catch(() => undefined);
    return;
  }

  const fullPath = resolveSafeDataPath(storagePath);
  await fs.promises.unlink(fullPath).catch(() => undefined);
}

export interface SupabaseHealth {
  configured: boolean;
  reachable: boolean;
  bucket: string;
  message: string;
}

let cachedHealth: { at: number; value: SupabaseHealth } | null = null;

/** Lightweight bucket probe used by the CMS dashboard banner (60s cache). */
export async function getSupabaseHealth(): Promise<SupabaseHealth> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      reachable: false,
      bucket: '',
      message:
        'Supabase Storage is not configured yet; uploads are stored in the persistent local DATA_DIR instead.',
    };
  }
  if (cachedHealth && Date.now() - cachedHealth.at < 60_000) return cachedHealth.value;

  const { baseUrl, key, bucket } = supabaseConfig();
  const value: SupabaseHealth = { configured: true, reachable: false, bucket, message: '' };
  try {
    const res = await fetch(`${baseUrl}/storage/v1/bucket/${bucket}`, {
      headers: { Authorization: `Bearer ${key}`, apikey: key },
      signal: AbortSignal.timeout(8_000),
    });
    if (res.ok) {
      const meta = (await res.json().catch(() => null)) as { public?: boolean } | null;
      value.reachable = true;
      value.message =
        meta && meta.public === false
          ? `Bucket "${bucket}" exists but is private. Mark it Public so uploaded photographs load on the website.`
          : `Supabase Storage ready (bucket "${bucket}").`;
    } else if (res.status === 404) {
      value.message = `Bucket "${bucket}" was not found in this Supabase project. Create it, or fix SUPABASE_BUCKET.`;
    } else if (res.status === 401 || res.status === 403) {
      value.message = 'Supabase rejected the service role key. Check SUPABASE_SERVICE_ROLE_KEY.';
    } else {
      value.message = `Supabase Storage responded with status ${res.status}.`;
    }
  } catch {
    value.message = 'Could not reach Supabase. Check SUPABASE_URL and network access.';
  }
  cachedHealth = { at: Date.now(), value };
  return value;
}
