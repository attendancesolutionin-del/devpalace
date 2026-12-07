import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { getConfiguredSiteUrl, SITE_HOST, SITE_URL } from '@/config/site';
import {
  AuditEventSchema,
  BlogPostSchema,
  BusinessSettingsSchema,
  ContactCtaEventSchema,
  ContactSettingsSchema,
  EnquiryRecordSchema,
  EventOfferingSchema,
  FacilityItemSchema,
  FaqItemSchema,
  MediaItemSchema,
  PageContentSchema,
  PublicSiteBootstrap,
  SeoSettingsSchema,
  TestimonialItemSchema,
  VenueSpaceSchema,
  type AuditEvent,
  type BlogPost,
  type BusinessSettings,
  type ContactCtaEvent,
  type ContactCtaKind,
  type ContactSettings,
  type EnquiryRecord,
  type EventOffering,
  type FacilityItem,
  type FaqItem,
  type MediaItem,
  type PageContent,
  type PageImages,
  type RedirectRule,
  type SeoSettings,
  type TestimonialItem,
  type VenueSpace,
} from '../shared/schemas';
import { mediaSrc, mediaThumbSrc } from '../shared/media';

const SchemaVersionFileSchema = z.object({
  schemaVersion: z.literal(1),
  initializedAt: z.string(),
  lastVerifiedAt: z.string(),
});

const MaintenanceLockSchema = z.object({
  active: z.boolean(),
  reason: z.string().optional(),
  startedAt: z.string().optional(),
});

const VERCEL_SEED_FILES = [
  'settings/business.json',
  'settings/contact.json',
  'pages/content.json',
  'content/venues.json',
  'content/events.json',
  'content/facilities.json',
  'content/faqs.json',
  'content/testimonials.json',
  'gallery/media.json',
  'blogs/posts.json',
  'seo/settings.json',
];

function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1' || process.env.VERCEL === 'true';
}

export function getDataDir(): string {
  const configured = process.env.DATA_DIR?.trim();
  const deployment = process.env.VERCEL_URL?.replace(/[^a-zA-Z0-9._-]/g, '_') || 'production';
  const base = configured
    ? path.resolve(configured)
    : isVercelRuntime()
      ? path.join(os.tmpdir(), 'dev-palace-data', deployment)
      : path.resolve(process.cwd(), 'data-store');
  const forbiddenRoots = [
    path.resolve(process.cwd(), 'public'),
    path.resolve(process.cwd(), 'dist'),
    path.resolve(process.cwd(), 'src'),
  ];
  for (const forbidden of forbiddenRoots) {
    if (base === forbidden || base.startsWith(forbidden + path.sep)) {
      throw new Error('DATA_DIR cannot be inside public, dist, or src directories');
    }
  }
  return base;
}

export function resolveSafeDataPath(relativePath: string): string {
  const baseDir = getDataDir();
  const cleanRel = relativePath.replace(/^[/\\]+/, '');
  const resolved = path.resolve(baseDir, cleanRel);
  if (resolved !== baseDir && !resolved.startsWith(baseDir + path.sep)) {
    throw new Error('Blocked unsafe data path traversal');
  }
  return resolved;
}

const resourceQueues = new Map<string, Promise<unknown>>();

async function withResourceLock<T>(resourceKey: string, task: () => Promise<T>): Promise<T> {
  const previous = resourceQueues.get(resourceKey) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  resourceQueues.set(resourceKey, current);
  await previous.catch(() => undefined);

  const lockFile = resolveSafeDataPath('system/write.lock');
  await fs.promises.mkdir(path.dirname(lockFile), { recursive: true });
  const deadline = Date.now() + 8000;
  let acquired = false;

  while (Date.now() < deadline) {
    try {
      const handle = await fs.promises.open(lockFile, 'wx');
      await handle.writeFile(
        JSON.stringify({ pid: process.pid, createdAt: Date.now(), resourceKey }),
        'utf8',
      );
      await handle.close();
      acquired = true;
      break;
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== 'EEXIST') throw err;
      try {
        const raw = await fs.promises.readFile(lockFile, 'utf8');
        const parsed = JSON.parse(raw) as { createdAt?: number };
        if (parsed.createdAt && Date.now() - parsed.createdAt > 15000) {
          await fs.promises.unlink(lockFile).catch(() => undefined);
          continue;
        }
      } catch {
        // Retry on transient read race
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  }

  if (!acquired) {
    release();
    throw new Error('Timed out acquiring data store write lock');
  }

  try {
    return await task();
  } finally {
    await fs.promises.unlink(lockFile).catch(() => undefined);
    release();
  }
}

async function assertNotInMaintenance(): Promise<void> {
  const maintPath = resolveSafeDataPath('system/maintenance.json');
  if (!fs.existsSync(maintPath)) return;
  try {
    const raw = await fs.promises.readFile(maintPath, 'utf8');
    const parsed = MaintenanceLockSchema.parse(JSON.parse(raw));
    if (parsed.active) {
      throw new Error('Data store is temporarily locked for maintenance/restore');
    }
  } catch (err) {
    if (err instanceof Error && err.message.includes('maintenance/restore')) {
      throw err;
    }
  }
}

export async function readJson<T>(schema: z.ZodType<T>, relativePath: string): Promise<T> {
  const fullPath = resolveSafeDataPath(relativePath);
  const raw = await fs.promises.readFile(fullPath, 'utf8');
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(raw);
  } catch {
    throw new Error(`Malformed JSON preserved at ${relativePath}; manual inspection required`);
  }
  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    throw new Error(
      `Schema validation failed at ${relativePath}: ${validated.error.issues[0]?.message ?? 'invalid structure'}`,
    );
  }
  return validated.data;
}

export async function writeJsonAtomic<T>(
  schema: z.ZodType<T>,
  relativePath: string,
  value: T,
  options?: { skipMaintenanceCheck?: boolean },
): Promise<T> {
  if (!options?.skipMaintenanceCheck) {
    await assertNotInMaintenance();
  }
  const validated = schema.parse(value);
  const fullPath = resolveSafeDataPath(relativePath);
  await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
  const tempPath = `${fullPath}.${process.pid}.${crypto.randomUUID()}.tmp`;
  const serialized = JSON.stringify(validated, null, 2);
  const handle = await fs.promises.open(tempPath, 'w');
  try {
    await handle.writeFile(serialized, 'utf8');
    await handle.sync().catch(() => undefined);
  } finally {
    await handle.close();
  }
  await fs.promises.rename(tempPath, fullPath);
  return validated;
}

export async function mutateJson<T>(
  schema: z.ZodType<T>,
  relativePath: string,
  updater: (current: T) => T,
): Promise<T> {
  return withResourceLock(relativePath, async () => {
    const current = await readJson(schema, relativePath);
    const next = updater(current);
    return writeJsonAtomic(schema, relativePath, next);
  });
}

export class RevisionConflictError extends Error {
  constructor(message = 'This record was updated elsewhere. Reload the latest version before saving.') {
    super(message);
    this.name = 'RevisionConflictError';
  }
}

function nowIso(): string {
  return new Date().toISOString();
}

function createInitialData() {
  const ts = nowIso();

  const business: BusinessSettings = {
    schemaVersion: 1,
    revision: 1,
    brandName: 'DEV PALACE',
    descriptor: 'Banquet Hall & Celebration Venue · Khorabar, Gorakhpur',
    city: 'Gorakhpur',
    state: 'Uttar Pradesh',
    country: 'India',
    ownerName: 'Alok Singh',
    landmark:
      'Near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar, Gorakhpur, Uttar Pradesh',
    streetAddress: 'Near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar',
    pinCode: '',
    addressVerified: false,
    establishedYear: '2005',
    showEstablishedYear: true,
    googleBusinessProfileUrl: '',
    gscVerificationToken: '',
    updatedAt: ts,
  };

  const contact: ContactSettings = {
    schemaVersion: 1,
    revision: 1,
    displayPhone: '099-368-93530',
    callablePhone: '+919936893530',
    showCallButton: true,
    whatsappNumber: '',
    showWhatsappButton: false,
    email: '',
    openingHours: '',
    mapEmbedUrl: '',
    instagramUrl: '',
    facebookUrl: '',
    youtubeUrl: '',
    updatedAt: ts,
  };

  const venueGalleryMedia: Array<Omit<MediaItem, 'thumbUrl' | 'thumbPath'>> = [
    {
      id: 'media-hall-aisle-opulent',
      storageProvider: 'asset',
      storagePath: '/images/venue/hall-aisle-opulent.jpg',
      url: '/images/venue/hall-aisle-opulent.jpg',
      altText:
        'Red-carpeted banquet hall with chandeliers, a floral ceiling canopy and gold sofa seating on both sides of a wide aisle',
      caption: 'Hall laid out with sofa seating on both sides',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 473255,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 5,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-floral-arch-aisle',
      storageProvider: 'asset',
      storagePath: '/images/venue/floral-arch-aisle.jpg',
      url: '/images/venue/floral-arch-aisle.jpg',
      altText:
        'Mirrored walkway beneath red and white floral arches with globe lamps and rows of sofas',
      caption: 'Floral arches over a mirrored walkway',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1536,
      height: 1024,
      bytes: 509811,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 6,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-night-pavilion',
      storageProvider: 'asset',
      storagePath: '/images/venue/night-pavilion.jpg',
      url: '/images/venue/night-pavilion.jpg',
      altText:
        'Open-air pavilion at night with red and yellow drapes, illuminated flower motifs and lounge seating',
      caption: 'Open-air pavilion lit for an evening function',
      category: 'open-air',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 374734,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 28,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-night-buffet-counter',
      storageProvider: 'asset',
      storagePath: '/images/venue/night-buffet-counter.jpg',
      url: '/images/venue/night-buffet-counter.jpg',
      altText:
        'Outdoor buffet counter under a yellow canopy with chafing dishes and serving staff',
      caption: 'Buffet counter under an evening canopy',
      category: 'catering',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 454694,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 8,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-hall-celebration',
      storageProvider: 'asset',
      storagePath: '/images/venue/hall-celebration.jpg',
      url: '/images/venue/hall-celebration.jpg',
      altText:
        'Banquet hall set for a wedding celebration with draped stage and round tables',
      caption: 'Banquet hall celebration setup',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 364243,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 2,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-golden-floral-stage',
      storageProvider: 'asset',
      storagePath: '/images/venue/golden-floral-stage.jpg',
      url: '/images/venue/golden-floral-stage.jpg',
      altText:
        'Golden floral wedding stage with draped curtains and warm uplighting',
      caption: 'Golden floral stage setting',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 900,
      bytes: 419654,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 3,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-floral-aisle',
      storageProvider: 'asset',
      storagePath: '/images/venue/floral-aisle.jpg',
      url: '/images/venue/floral-aisle.jpg',
      altText:
        'Floral wedding aisle lined with white and blush flower arrangements',
      caption: 'Floral aisle walkway',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1536,
      height: 1024,
      bytes: 482909,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 4,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-celebration-canopy',
      storageProvider: 'asset',
      storagePath: '/images/venue/celebration-canopy.jpg',
      url: '/images/venue/celebration-canopy.jpg',
      altText:
        'Draped celebration canopy lit with warm lanterns and floral accents',
      caption: 'Draped celebration canopy',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 451043,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 26,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-pink-floral-stage',
      storageProvider: 'asset',
      storagePath: '/images/venue/pink-floral-stage.jpg',
      url: '/images/venue/pink-floral-stage.jpg',
      altText:
        'Wedding stage dressed in pink and white flowers with soft lighting',
      caption: 'Pink floral stage arrangement',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 417495,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 27,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-wedding-entrance-night',
      storageProvider: 'asset',
      storagePath: '/images/venue/wedding-entrance-night.jpg',
      url: '/images/venue/wedding-entrance-night.jpg',
      altText:
        'Wedding venue entrance lit for an evening celebration',
      caption: 'Venue entrance at night',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 397974,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 7,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-illuminated-buffet',
      storageProvider: 'asset',
      storagePath: '/images/venue/illuminated-buffet.jpg',
      url: '/images/venue/illuminated-buffet.jpg',
      altText:
        'Evening buffet spread under warm decorative lighting',
      caption: 'Evening buffet lighting',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 406693,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 29,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-garland-welcome',
      storageProvider: 'asset',
      storagePath: '/images/venue/garland-welcome.jpg',
      url: '/images/venue/garland-welcome.jpg',
      altText:
        'Entrance decorated with marigold and rose garlands for a celebration',
      caption: 'Garland-decorated entrance',
      category: 'haldi',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 233033,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 9,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-hall-group-portrait',
      storageProvider: 'asset',
      storagePath: '/images/venue/hall-group-portrait.jpg',
      url: '/images/venue/hall-group-portrait.jpg',
      altText:
        'Guests gathered for a group photograph inside a decorated banquet hall',
      caption: 'Family gathering in the banquet hall',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 355142,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 10,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-wedding-buffet',
      storageProvider: 'asset',
      storagePath: '/images/venue/wedding-buffet.jpg',
      url: '/images/venue/wedding-buffet.jpg',
      altText:
        'Buffet counter styled with florals at an Indian wedding celebration',
      caption: 'Styled buffet counter',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 335467,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 11,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-anniversary-cake',
      storageProvider: 'asset',
      storagePath: '/images/venue/anniversary-cake.jpg',
      url: '/images/venue/anniversary-cake.jpg',
      altText:
        'Anniversary cake table with candles and gold accents',
      caption: 'Anniversary cake table',
      category: 'reception',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 197988,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 12,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-anniversary-entrance',
      storageProvider: 'asset',
      storagePath: '/images/venue/anniversary-entrance.jpg',
      url: '/images/venue/anniversary-entrance.jpg',
      altText:
        'Illuminated anniversary celebration entrance with a floral archway',
      caption: 'Illuminated celebration entrance',
      category: 'reception',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 441553,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 13,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-gold-white-display',
      storageProvider: 'asset',
      storagePath: '/images/venue/gold-white-display.jpg',
      url: '/images/venue/gold-white-display.jpg',
      altText:
        'Gold and white wedding display with ornate frames and florals',
      caption: 'Gold and white display setting',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 412126,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 14,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-radha-krishna-stage',
      storageProvider: 'asset',
      storagePath: '/images/venue/radha-krishna-stage.jpg',
      url: '/images/venue/radha-krishna-stage.jpg',
      altText:
        'Radha Krishna idols placed on a festive decorated stage',
      caption: 'Festive Radha Krishna stage',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1536,
      height: 1024,
      bytes: 350794,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 15,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-ganesha-shrine',
      storageProvider: 'asset',
      storagePath: '/images/venue/ganesha-shrine.jpg',
      url: '/images/venue/ganesha-shrine.jpg',
      altText:
        'Pink floral Ganesha shrine glowing with warm lamps',
      caption: 'Floral Ganesha shrine',
      category: 'haldi',
      mimeType: 'image/jpeg',
      width: 1448,
      height: 1086,
      bytes: 342344,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 16,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-ring-box-marigolds',
      storageProvider: 'asset',
      storagePath: '/images/venue/ring-box-marigolds.jpg',
      url: '/images/venue/ring-box-marigolds.jpg',
      altText:
        'Teal ring box resting among marigold flowers',
      caption: 'Ring box among marigolds',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 219632,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 17,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-pavilion-gathering',
      storageProvider: 'asset',
      storagePath: '/images/venue/pavilion-gathering.jpg',
      url: '/images/venue/pavilion-gathering.jpg',
      altText:
        'Guests seated under a decorated pavilion for a daytime celebration',
      caption: 'Pavilion seating for a gathering',
      category: 'mehndi',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 372520,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 18,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-dj-setup',
      storageProvider: 'asset',
      storagePath: '/images/venue/dj-setup.jpg',
      url: '/images/venue/dj-setup.jpg',
      altText:
        'DJ and lighting setup on a wedding hall stage',
      caption: 'DJ and lighting setup',
      category: 'sangeet',
      mimeType: 'image/jpeg',
      width: 1537,
      height: 1023,
      bytes: 368070,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 19,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-floral-aisle-2',
      storageProvider: 'asset',
      storagePath: '/images/venue/floral-aisle-2.jpg',
      url: '/images/venue/floral-aisle-2.jpg',
      altText:
        'Wide floral aisle arranged with pillars and hanging blooms',
      caption: 'Aisle with floral pillars',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1447,
      height: 1087,
      bytes: 480709,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: false,
      sortOrder: 20,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
  ];

  const seededMedia: Array<Omit<MediaItem, 'thumbUrl' | 'thumbPath'>> = [
    {
      id: 'media-hero-hall',
      storageProvider: 'asset',
      storagePath: '/images/hero_banquet_hall_1796282273827.jpg',
      url: '/images/hero_banquet_hall_1796282273827.jpg',
      altText: 'Illustrative indoor banquet hall dining layout with ivory linens and warm chandelier lighting',
      caption: 'Grand Indoor Banquet Setting (Illustrative venue preview — replace with actual Dev Palace photographs in CMS)',
      category: 'banquet-hall',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 900,
      bytes: 280000,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 1,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    ...venueGalleryMedia,
    {
      id: 'media-open-lawn',
      storageProvider: 'asset',
      storagePath: '/images/space_open_lawn_1796282273661.jpg',
      url: '/images/space_open_lawn_1796282273661.jpg',
      altText: 'Illustrative evening open-air celebration lawn with warm amber lanterns and cream draped pavilion seating',
      caption: 'Evening Open-Air Lawn Preview (Illustrative preview — replace with owner photographs)',
      category: 'open-air',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 1200,
      bytes: 260000,
      focalPointX: 50,
      focalPointY: 55,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 21,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-wedding-mandap',
      storageProvider: 'asset',
      storagePath: '/images/event_wedding_mandap_1796282275624.jpg',
      url: '/images/event_wedding_mandap_1796282275624.jpg',
      altText: 'Illustrative wedding mandap arrangement in cream florals, deep berry roses, and warm brass pillars',
      caption: 'Wedding Mandap Arrangement (Illustrative preview)',
      category: 'wedding',
      mimeType: 'image/jpeg',
      width: 1200,
      height: 1600,
      bytes: 250000,
      focalPointX: 50,
      focalPointY: 42,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 22,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-haldi-courtyard',
      storageProvider: 'asset',
      storagePath: '/images/event_haldi_courtyard_1796282275853.jpg',
      url: '/images/event_haldi_courtyard_1796282275853.jpg',
      altText: 'Illustrative sunlit Haldi ceremony seating with marigold garlands and brass vessels',
      caption: 'Haldi Morning Courtyard Setting (Illustrative preview)',
      category: 'haldi',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 1200,
      bytes: 245000,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 23,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-mehndi-lounge',
      storageProvider: 'asset',
      storagePath: '/images/event_mehndi_lounge_1796282276234.jpg',
      url: '/images/event_mehndi_lounge_1796282276234.jpg',
      altText: 'Illustrative botanical Mehndi pavilion with greenery, cream seating, and brass trays',
      caption: 'Mehndi Garden Pavilion (Illustrative preview)',
      category: 'mehndi',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 1200,
      bytes: 240000,
      focalPointX: 50,
      focalPointY: 50,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 24,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'media-sangeet-twilight',
      storageProvider: 'asset',
      storagePath: '/images/event_sangeet_twilight_1796288009136.jpg',
      url: '/images/event_sangeet_twilight_1796288009136.jpg',
      altText:
        'Illustrative midnight royal plum Sangeet celebration lounge with glowing brass jhoomar chandeliers and champagne candlelight',
      caption: 'Sangeet Evening & Jhoomar Stage Setting (Illustrative preview)',
      category: 'sangeet',
      mimeType: 'image/jpeg',
      width: 1600,
      height: 1200,
      bytes: 270000,
      focalPointX: 50,
      focalPointY: 46,
      published: true,
      featured: true,
      isSamplePreview: true,
      sortOrder: 25,
      uploadedAt: ts,
      updatedAt: ts,
      revision: 1,
    },
  ];

  const media: MediaItem[] = seededMedia.map((item) => ({
    ...item,
    thumbUrl: '',
    thumbPath: '',
  }));

  const spaces: VenueSpace[] = [
    {
      id: 'space-ac-hall',
      slug: 'ac-banquet-hall',
      name: 'Air-Conditioned Banquet Hall',
      category: 'ac-hall',
      tagline: 'Indoor temperature-controlled celebration space',
      shortDescription:
        'An enclosed air-conditioned banquet setting in Gorakhpur suited for receptions, family ceremonies, and formal gatherings.',
      description:
        'Designed for comfort across summer afternoons and winter evenings, the Air-Conditioned Banquet Hall provides a dedicated indoor venue for family celebrations, wedding ceremonies, and milestone dinners. Exact guest capacity, seating layouts, and date availability are shared directly by the Dev Palace team upon enquiry.',
      capacityNote: 'Guest capacity confirmed by venue team on enquiry',
      dimensionsNote: '',
      features: [
        'Climate-controlled indoor hall environment',
        'Flexible seating and stage orientation',
        'Dedicated family & guest entry flow',
      ],
      imageId: 'media-hall-celebration',
      heroImageId: 'media-hero-hall',
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 1,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'space-open-air',
      slug: 'open-air-lawn',
      name: 'Open-Air Celebration Lawn',
      category: 'open-air',
      tagline: 'Spacious outdoor grounds for evening ceremonies',
      shortDescription:
        'An open-air lawn venue suited for evening wedding functions, cultural gatherings, and family receptions under the sky.',
      description:
        'Our Open-Air Celebration Lawn offers natural breathing room for wedding processions, outdoor dining arrangements, and daytime ceremonies such as Haldi or Mehndi. Reach out with your preferred date and approximate guest list so the Dev Palace team can discuss space suitability.',
      capacityNote: 'Guest capacity confirmed by venue team on enquiry',
      dimensionsNote: '',
      features: [
        'Open-sky lawn setting for evening & daytime functions',
        'Adaptable layout for ceremony & dining zones',
        'Convenient Rampur Tiraha landmark access',
      ],
      imageId: 'media-celebration-canopy',
      heroImageId: 'media-open-lawn',
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 2,
      updatedAt: ts,
      revision: 1,
    },
  ];

  const events: EventOffering[] = [
    {
      id: 'event-wedding',
      slug: 'wedding-venue-in-gorakhpur',
      title: 'Weddings & Marriage Ceremonies',
      themeKey: 'wedding',
      summary:
        'Host baraat welcomes, jaimala evenings, family wedding feasts, and sacred late-night pheras in a dignified Gorakhpur setting.',
      description:
        'Dev Palace welcomes families planning wedding ceremonies and marriage celebrations in Gorakhpur. Whether you prefer the comfort of an air-conditioned indoor hall or the expanse of an open-air setting, submit an enquiry with your preferred wedding dates to discuss venue suitability directly with owner Alok Singh and team.',
      highlights: [
        'Indoor AC hall and open-air lawn options',
        'Dedicated venue walkthroughs prior to confirmation',
        'Direct coordination with the venue management',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Baraat Arrival & Welcome',
          title: 'Dignified Procession & Family Assembly',
          description:
            'Welcoming entry zone near Rampur Tiraha giving relatives, elders, and travelling guests calm space to gather prior to ceremonial proceedings.',
          spaceFit: 'Open-Air Celebration Lawn / Main Arrival Courtyard',
        },
        {
          phase: '02 · Jaimala & Stage Exchange',
          title: 'Luminous Stage Focal Point',
          description:
            'Spacious sightlines structured for floral varmala backdrops, family group photographs, and comfortable front-row elder seating.',
          spaceFit: 'Air-Conditioned Hall Stage or Open Lawn Stage',
        },
        {
          phase: '03 · Wedding Feast & Hospitality',
          title: 'Unhurried Multi-Zone Dining Flow',
          description:
            'Separated dining movement keeping buffet counters, family elders, and dessert seating well spaced throughout the evening.',
          spaceFit: 'Dedicated Banquet Dining Layout',
        },
        {
          phase: '04 · Sacred Mandap & Pheras',
          title: 'Serene Late-Night Havan Setting',
          description:
            'Climate-sheltered indoor hall comfort or tranquil open-sky mandap arrangement for immediate family rituals through the night.',
          spaceFit: 'Air-Conditioned Hall (All-Season Late-Night Comfort)',
        },
      ],
      imageId: 'media-hall-aisle-opulent',
      heroImageId: 'media-wedding-mandap',
      dedicatedPath: '/wedding-venue-in-gorakhpur',
      seoKeywords: [
        'wedding venue in Gorakhpur',
        'marriage hall in Gorakhpur',
        'wedding banquet hall Gorakhpur',
        'baraat welcome venue Khorabar',
        'jaimala and pheras venue Gorakhpur',
        'AC wedding hall near Rampur Tiraha',
      ],
      published: true,
      verificationStatus: 'confirmed',
      sortOrder: 1,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-haldi',
      slug: 'haldi-ceremony-in-gorakhpur',
      title: 'Haldi & Sunlit Morning Rituals',
      themeKey: 'haldi',
      summary:
        'Warm, sunlit daytime venue settings tailored for marigold-draped Haldi mornings and joyful family blessings.',
      description:
        'Bright morning rituals deserve an uncluttered, sunlit venue illuminated by warm turmeric tones, fresh genda phool garlands, and brass urlis. Enquire with Dev Palace to explore daytime availability, courtyard circle seating, and cool indoor respite options for elders.',
      highlights: [
        'Morning & midday celebration windows suited to daylight rituals',
        'Open-air sunlight courtyard with adjacent air-conditioned respite',
        'Convenient Rampur Tiraha location for close family arrival',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Morning Courtyard Setup',
          title: 'Genda Phool & Hammered Brass Ambiance',
          description:
            'Open daylight layout suited for fresh marigold garlands, floral brass urlis, and colorful morning seating.',
          spaceFit: 'Open-Air Celebration Lawn / Courtyard',
        },
        {
          phase: '02 · Circle Rituals & Blessings',
          title: 'Intimate Elder & Cousin Seating Ring',
          description:
            'Uncluttered center seating allowing family members to gather closely around the bride or groom for folk songs and haldi blessings.',
          spaceFit: 'Open-Air Courtyard Pavilion',
        },
        {
          phase: '03 · Midday Cooling & Refreshments',
          title: 'Shaded Indoor Comfort After Rituals',
          description:
            'Smooth transition into the indoor air-conditioned banquet hall for midday refreshments and relaxed family lunch.',
          spaceFit: 'Adjacent Air-Conditioned Banquet Hall',
        },
      ],
      imageId: 'media-garland-welcome',
      heroImageId: 'media-haldi-courtyard',
      dedicatedPath: '/haldi-ceremony-in-gorakhpur',
      seoKeywords: [
        'Haldi ceremony venue in Gorakhpur',
        'Haldi decoration lawn Gorakhpur',
        'daytime Haldi function hall Khorabar',
        'Haldi ceremony near Rampur Tiraha',
        'open-air lawn for Haldi Gorakhpur',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 2,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-mehndi',
      slug: 'mehndi-ceremony-in-gorakhpur',
      title: 'Mehndi & Botanical Courtyard Gatherings',
      themeKey: 'mehndi',
      summary:
        'Unhurried emerald garden afternoons with comfortable seating clusters for henna artists, folk music, and family conversations.',
      description:
        'Host an inviting Mehndi celebration framed in lush botanical greens, jasmine vines, and antique gold details. With natural afternoon light for henna artistry and relaxed seating for elders and cousins, contact Dev Palace to check dates for your daytime celebration.',
      highlights: [
        'Bright afternoon light designed for henna artistry',
        'Flexible lounge seating clusters for elders and friends',
        'Smooth movement across shaded lawns and indoor AC hall access',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Botanical Arrival',
          title: 'Jasmine Vine Courtyard Welcome',
          description:
            'Serene emerald-and-ivory seating layout welcoming relatives into a breezy daytime garden setting.',
          spaceFit: 'Open-Air Lawn / Shaded Courtyard',
        },
        {
          phase: '02 · Henna Artistry Lounge',
          title: 'Even Daylight & Artist Comfort',
          description:
            'Well-spaced diwan clusters positioned for clear daylight, comfortable artist posture, and relaxed conversation.',
          spaceFit: 'Shaded Lawn Pavilion or Indoor Hall',
        },
        {
          phase: '03 · Evening Tea & Folk Songs',
          title: 'Acoustic Family Gathering Space',
          description:
            'Easy layout for dholki circle singing, light refreshments, and afternoon family photographs before dusk.',
          spaceFit: 'Open-Air Grounds / Adjacent Hall',
        },
      ],
      imageId: 'media-pavilion-gathering',
      heroImageId: 'media-mehndi-lounge',
      dedicatedPath: '/mehndi-ceremony-in-gorakhpur',
      seoKeywords: [
        'Mehndi ceremony venue in Gorakhpur',
        'Mehndi function hall Khorabar',
        'Mehndi lawn venue Gorakhpur',
        'afternoon Mehndi gathering venue',
        'Mehndi ceremony near Sanskriti Public School',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 3,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-sangeet',
      slug: 'sangeet-night-in-gorakhpur',
      title: 'Sangeet Night & Musical Celebrations',
      themeKey: 'sangeet',
      summary:
        'Atmospheric midnight royal plum evenings illuminated by brass jhoomar lighting, central performance stages, and family celebration.',
      description:
        'Transform evening celebrations into a radiant Sangeet gala with rich twilight acoustics, warm champagne candlelight, and unobstructed choreography stage sightlines. Share your preferred Sangeet date with Dev Palace to coordinate indoor AC hall staging or open-sky lighting.',
      highlights: [
        'Central performance stage orientation with clear elder seating views',
        'Atmospheric evening lighting suited for jhoomar & spotlight settings',
        'Indoor temperature-controlled hall comfort through late-evening dances',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Twilight Lounge Arrival',
          title: 'Candlelit & Brass Jhoomar Welcome',
          description:
            'Rich evening ambiance with cocktail round seating where families settle in comfortably before performances open.',
          spaceFit: 'Air-Conditioned Banquet Hall Foyer',
        },
        {
          phase: '02 · Main Stage Performances',
          title: 'Choreography Floor & Clear Sightlines',
          description:
            'Unobstructed central dance floor framing choreographed family performances under focused jhoomar spotlights.',
          spaceFit: 'Air-Conditioned Banquet Hall Stage',
        },
        {
          phase: '03 · Celebratory Gala Supper',
          title: 'Unhurried Late-Evening Hospitality',
          description:
            'Dedicated dining arrangement supporting relaxed family mingling and dinner after the musical showcase.',
          spaceFit: 'Banquet Dining Wing / Open-Air Option',
        },
      ],
      imageId: 'media-dj-setup',
      heroImageId: 'media-sangeet-twilight',
      dedicatedPath: '/sangeet-night-in-gorakhpur',
      seoKeywords: [
        'Sangeet night venue in Gorakhpur',
        'Sangeet party hall Khorabar',
        'DJ and stage venue for Sangeet Gorakhpur',
        'evening Sangeet function venue',
        'Sangeet dinner venue near Rampur Tiraha',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 4,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-birthday',
      slug: 'birthday-party-venue-in-gorakhpur',
      title: 'Birthday Parties & Family Milestones',
      themeKey: 'birthday',
      summary:
        'Celebrate milestone birthdays, naming gatherings, and warm family dinners in a clean, welcoming banquet hall.',
      description:
        'From first birthdays to milestone family dinners, Dev Palace provides a hospitable venue in Gorakhpur where relatives and friends can gather comfortably. Share your preferred date and approximate guest count to check venue availability.',
      highlights: [
        'Suitable for daytime lunches and evening celebrations',
        'Indoor hall comfort for guests of all ages',
        'Simple enquiry process with direct venue confirmation',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Guest Arrival',
          title: 'Warm Welcome & Seating Comfort',
          description:
            'Easy indoor seating for elders, parents, and children with clean sightlines across the celebration space.',
          spaceFit: 'Air-Conditioned Banquet Hall',
        },
        {
          phase: '02 · Cake & Family Moments',
          title: 'Central Stage & Photo Area',
          description:
            'Flexible floor orientation for family speeches, cake cutting, and unhurried group photographs.',
          spaceFit: 'Indoor Banquet Hall',
        },
        {
          phase: '03 · Family Dinner',
          title: 'Unhurried Dining Experience',
          description:
            'Thoughtful layout separating dining movement from main seating so guests dine comfortably.',
          spaceFit: 'Indoor Hall / Lawn Option',
        },
      ],
      imageId: 'media-night-pavilion',
      heroImageId: 'media-hero-hall',
      dedicatedPath: '/birthday-party-venue-in-gorakhpur',
      seoKeywords: [
        'birthday party venue in Gorakhpur',
        'birthday party hall Khorabar',
        'kids birthday celebration venue Gorakhpur',
        'small party hall near Rampur Tiraha',
        'birthday dinner hall in Gorakhpur',
      ],
      published: true,
      verificationStatus: 'confirmed',
      sortOrder: 5,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-anniversary',
      slug: 'anniversary-party-venue-in-gorakhpur',
      title: 'Anniversary Parties & Family Milestones',
      themeKey: 'anniversary',
      summary:
        'Marriage anniversaries, silver and golden milestones, and family dinners hosted in an air-conditioned hall with an open lawn for the evening.',
      description:
        'A marriage anniversary usually brings the family back to one table after years. Dev Palace hosts these evenings in an air-conditioned hall for the cake, the speeches and the meal, with the open lawn available for photographs and greeting. Share the milestone, your date and the approximate guest count to check availability directly with the venue team.',
      highlights: [
        'Indoor hall for cake cutting, speeches and seated dining',
        'Open lawn for family photographs and evening greeting',
        'One address near Rampur Tiraha for relatives travelling in',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Family Welcome',
          title: 'A calm entry for relatives arriving together',
          description:
            'Arriving families are greeted in the entry area before moving to the hall, so the greeting does not block the doorway.',
          spaceFit: 'Main Arrival Area / Hall Foyer',
        },
        {
          phase: '02 · Cake, Garland & Speeches',
          title: 'A simple backdrop for the milestone moment',
          description:
            'The cake table and couple seating are placed with a clean backdrop and space for children and grandchildren to step in for photographs.',
          spaceFit: 'Air-Conditioned Hall Stage',
        },
        {
          phase: '03 · Anniversary Dinner',
          title: 'An unhurried meal for every generation',
          description:
            'Dining is laid out so buffet movement, elder seating and dessert service stay apart during the evening.',
          spaceFit: 'Dedicated Banquet Dining Layout',
        },
      ],
      imageId: 'media-anniversary-cake',
      heroImageId: 'media-hero-hall',
      dedicatedPath: '/anniversary-party-venue-in-gorakhpur',
      seoKeywords: [
        'anniversary party venue in Gorakhpur',
        'marriage anniversary hall Khorabar',
        'anniversary dinner venue Gorakhpur',
        'family celebration hall near Rampur Tiraha',
        'anniversary party lawn Gorakhpur',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 6,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-engagement',
      slug: 'sagayi-engagement-venue-in-gorakhpur',
      title: 'Engagement & Sagayi Ceremonies',
      themeKey: 'engagement',
      summary:
        'Ring ceremonies, sagayi and roka gatherings hosted with a comfortable hall for elders and a lawn for the family photographs.',
      description:
        'An engagement is usually a shorter function than a wedding, but it carries a lot of family weight. Dev Palace offers an air-conditioned hall for the ring exchange, blessings and meal, and an open lawn for arrival photographs and casual meeting. Share your preferred date and approximate guest count to check availability for your sagayi directly with the team.',
      highlights: [
        'Ring ceremony seating with clear sightlines for elders',
        'Gentle lighting and a simple stage for engagement photographs',
        'One venue for both families to meet near Rampur Tiraha',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Both Families Arrive',
          title: 'A welcome that gives everyone time',
          description:
            'Entry and seating are planned so both families can meet comfortably before the ring ceremony begins, without crowding the stage.',
          spaceFit: 'Main Arrival Area / Hall',
        },
        {
          phase: '02 · Ring Exchange & Blessings',
          title: 'An intimate centre for the ceremony',
          description:
            'The stage is kept simple and open so the couple, the elders and the photographer all have room during the ring exchange.',
          spaceFit: 'Air-Conditioned Hall Stage',
        },
        {
          phase: '03 · Sagayi Lunch or Dinner',
          title: 'A meal that keeps the gathering together',
          description:
            'Dining is arranged so that both families can sit, greet and eat without the buffet line cutting through the seating.',
          spaceFit: 'Banquet Dining Area / Lawn Option',
        },
      ],
      imageId: 'media-floral-arch-aisle',
      heroImageId: 'media-mehndi-lounge',
      dedicatedPath: '/sagayi-engagement-venue-in-gorakhpur',
      seoKeywords: [
        'engagement venue in Gorakhpur',
        'sagayi ceremony hall Khorabar',
        'ring ceremony venue Gorakhpur',
        'engagement party hall near Rampur Tiraha',
        'sagai function lawn in Gorakhpur',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 7,
      updatedAt: ts,
      revision: 1,
    },
    {
      id: 'event-party',
      slug: 'party-hall-in-gorakhpur',
      title: 'Parties & Get-Togethers',
      themeKey: 'party',
      summary:
        'Kitty parties, reunion dinners, farewells and family get-togethers hosted in an air-conditioned hall or on the open lawn.',
      description:
        'Not every booking needs a full wedding programme. Dev Palace also hosts quieter bookings — kitty parties, reunions, farewell dinners and family get-togethers — where the main requirement is a comfortable room, a clean dining route and enough time to talk. Share the format, date and approximate guest count so the team can suggest the hall or the lawn.',
      highlights: [
        'Smaller gatherings without a stage-heavy layout',
        'Seated dinner or casual buffet discussed for your group',
        'Dev Palace operates as a banquet venue — timings are confirmed directly',
      ],
      ceremonyFlow: [
        {
          phase: '01 · Arrival & Mingling',
          title: 'Open space before the programme starts',
          description:
            'Guests settle in a lounge-style layout first, so the room does not feel like a formal function from the first minute.',
          spaceFit: 'Hall Foyer / Open-Air Lawn',
        },
        {
          phase: '02 · Programme or Games',
          title: 'A centre that can be set up or cleared',
          description:
            'Games, small performances or anniversary-style celebrations get a flexible centre, arranged for your format rather than a fixed stage.',
          spaceFit: 'Air-Conditioned Banquet Hall',
        },
        {
          phase: '03 · Dinner & Farewell',
          title: 'A dining route that keeps conversations going',
          description:
            'Dinner is served with space between the buffet and the seating, so guests can move, refill and return to their table.',
          spaceFit: 'Banquet Dining Area',
        },
      ],
      imageId: 'media-night-buffet-counter',
      heroImageId: 'media-sangeet-twilight',
      dedicatedPath: '/party-hall-in-gorakhpur',
      seoKeywords: [
        'party hall in Gorakhpur',
        'party venue in Khorabar',
        'family get-together hall Gorakhpur',
        'small function hall near Rampur Tiraha',
        'reception and party venue Gorakhpur',
      ],
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 8,
      updatedAt: ts,
      revision: 1,
    },
  ];

  const facilities: FacilityItem[] = [
    {
      id: 'fac-ac-space',
      title: 'Air-Conditioned Hall Option',
      description: 'Climate-controlled indoor banquet environment for year-round comfort (confirm details with venue).',
      category: 'comfort',
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 1,
    },
    {
      id: 'fac-open-air',
      title: 'Open-Air Lawn Option',
      description: 'Outdoor celebration grounds suitable for evening receptions and daytime rituals (confirm details with venue).',
      category: 'space',
      published: true,
      verificationStatus: 'pending-verification',
      sortOrder: 2,
    },
    {
      id: 'fac-landmark',
      title: 'Khorabar & Deoria Road Landmark Access',
      description:
        'Situated near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar, Gorakhpur for straightforward guest arrival.',
      category: 'access',
      published: true,
      verificationStatus: 'confirmed',
      sortOrder: 3,
    },
    {
      id: 'fac-walkthrough',
      title: 'In-Person Venue Walkthroughs',
      description: 'Prospective families can schedule a site visit after submitting a date enquiry.',
      category: 'hospitality',
      published: true,
      verificationStatus: 'confirmed',
      sortOrder: 4,
    },
  ];

  const faqs: FaqItem[] = [
    {
      id: 'faq-booking',
      question: 'Does submitting the online form confirm my booking at Dev Palace?',
      answer:
        'No. Submitting the website form sends an event enquiry to the Dev Palace team. Date availability, venue suitability, and booking confirmation are handled directly after speaking with the management.',
      published: true,
      sortOrder: 1,
    },
    {
      id: 'faq-location',
      question: 'Where is Dev Palace located in Khorabar, Gorakhpur?',
      answer:
        'Dev Palace is located near Sanskriti Public School & Engineering College at Rampur Tiraha, Khorabar, Gorakhpur, Uttar Pradesh. Families can call 099-368-93530 or open the Khorabar Google Maps directions link prior to visiting.',
      published: true,
      sortOrder: 2,
    },
    {
      id: 'faq-khorabar-directions',
      question: 'How easy is it for outstation wedding guests to reach Rampur Tiraha, Khorabar?',
      answer:
        'Our location near Sanskriti Public School & Engineering College at Rampur Tiraha in Khorabar provides a clear, recognizable landmark along the Deoria Road / Engineering College corridor in Gorakhpur for visiting relatives and baraat arrivals.',
      published: true,
      sortOrder: 3,
    },
    {
      id: 'faq-heritage-events',
      question: 'How long has Dev Palace been hosting weddings and family celebrations?',
      answer:
        'Established in 2005, Dev Palace has been hosting weddings, marriage receptions, Haldi mornings, Mehndi gatherings, Sangeet nights, and birthday celebrations for families across Khorabar and Gorakhpur.',
      published: true,
      sortOrder: 4,
    },
    {
      id: 'faq-spaces',
      question: 'What venue spaces can families enquire about?',
      answer:
        'You can enquire about our Air-Conditioned Banquet Hall and Open-Air Celebration Lawn options, depending on your preferred dates, guest count, and event type.',
      published: true,
      sortOrder: 5,
    },
    {
      id: 'faq-services',
      question: 'Are decoration, catering, or pricing packages listed online?',
      answer:
        'Because family celebrations vary widely in format and requirements, specific arrangements, guest capacities, and commercial terms are discussed directly during your enquiry consultation rather than displayed as fixed online packages.',
      published: true,
      sortOrder: 6,
    },
  ];

  const pages: PageContent = {
    schemaVersion: 1,
    revision: 1,
    home: {
      heroEyebrow: 'DEV PALACE · KHORABAR, GORAKHPUR · EST. 2005',
      heroHeadline: 'A dignified setting for Gorakhpur’s cherished celebrations.',
      heroSubheadline:
        'Hosting weddings, receptions, and family milestones since 2005 near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar. Call or send an enquiry to check date availability.',
      heroPrimaryCtaLabel: 'Enquire Now',
      heroSecondaryCtaLabel: 'Explore Spaces',
      heroImageId: 'media-hero-hall',
      introEyebrow: 'THE VENUE · SINCE 2005',
      introHeading: 'Hospitality grounded in clarity and warmth.',
      introBody:
        'Serving families across Khorabar and Gorakhpur since 2005, Dev Palace is a dedicated banquet hall and open-air celebration venue near Rampur Tiraha. Rather than rushing guests through rigid templates, we invite families to visit our AC banquet hall and celebration lawn in person, discuss preferred dates directly with our management team, and plan a celebration that feels genuinely theirs.',
      ctaBannerHeading: 'Planning a celebration in Khorabar, Gorakhpur?',
      ctaBannerBody:
        'Share your preferred date, event type, and approximate guest count—or call 099-368-93530 to schedule a walkthrough near Rampur Tiraha.',
      showTestimonialsSection: false,
      showCateringSection: false,
    },
    about: {
      headline: 'About Dev Palace',
      lead: 'Serving Khorabar & Gorakhpur families since 2005 near Rampur Tiraha, Uttar Pradesh.',
      storyParagraphs: [
        'Established in 2005, Dev Palace is dedicated to providing a calm, welcoming banquet hall and open-air lawn for weddings, birthday parties, and milestone family gatherings in Gorakhpur. Situated near Sanskriti Public School & Engineering College at Rampur Tiraha in Khorabar, the venue offers an unmistakable landmark for local and visiting relatives alike.',
        'Under the stewardship of owner Alok Singh, Dev Palace emphasizes transparent communication: families visit the premises, review indoor air-conditioned and open-air options firsthand, and confirm availability directly with the venue team.',
      ],
      hospitalityNote:
        'Dev Palace operates strictly as a banquet and celebration venue. All event specifications, date availability, and terms are confirmed personally by the owner.',
    },
    catering: {
      enabled: false,
      headline: 'Catering & Dining Enquiries',
      description:
        'Catering preferences and dining arrangements can be discussed directly with the Dev Palace team once your preferred event date is reviewed.',
      notes: [
        'Discuss dietary preferences directly during venue enquiry',
        'Verified dining details published once confirmed by management',
      ],
    },
    images: {
      galleryHeroImageId: '',
      aboutHeroImageId: '',
      aboutSecondaryImageId: '',
    },
    legal: {
      privacyPolicyParagraphs: [
        'Dev Palace collects contact details submitted through our enquiry form solely to respond to venue availability requests and coordinate site visits.',
        'We do not sell, rent, or publish visitor enquiry details. Enquiry records are retained securely for customer follow-up and can be removed upon direct request to the venue management.',
      ],
      termsParagraphs: [
        `Submitting an online enquiry on ${SITE_HOST} does not constitute a confirmed venue reservation or payment agreement.`,
        'All venue dates, guest capacities, permitted facilities, and booking terms are confirmed exclusively in writing or in person with Dev Palace management.',
      ],
    },
    updatedAt: ts,
  };

  const additionalBlogPosts: BlogPost[] =   [
    {
      "id": "blog-marriage-hall-vs-banquet",
      "slug": "marriage-hall-vs-banquet-hall-gorakhpur",
      "title": "Marriage Hall or Banquet Hall? How Gorakhpur Families Choose",
      "excerpt": "The words are often used interchangeably, but the right choice depends on the ritual, meal style and how your guests move through the venue.",
      "category": "Venue Guidance",
      "authorName": "Dev Palace Editorial",
      "readTimeMinutes": 5,
      "featuredImageId": "media-floral-aisle",
      heroImageId: "media-hero-hall",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Searching for a marriage hall in Gorakhpur usually returns the same set of venues that also describe themselves as banquet halls, party lawns or wedding venues. The labels overlap because families use them interchangeably. What changes from one property to another is not the name but how the space handles a ceremony, a meal and the movement of guests."
        },
        {
          "type": "heading",
          "text": "What families usually mean by marriage hall"
        },
        {
          "type": "paragraph",
          "text": "In everyday conversation, a marriage hall often means an enclosed venue where the ceremony and dinner happen at one address. A banquet hall usually implies the same indoor setting with a kitchen and dining area. An open-air lawn is the outdoor version. None of these labels tells you whether the venue suits a morning Haldi, an evening reception or a large seated dinner, so ask what is actually included."
        },
        {
          "type": "heading",
          "text": "Match the format to the ritual"
        },
        {
          "type": "paragraph",
          "text": "A wedding ceremony needs a clear focal point for the mandap and enough circulation for guests to greet the couple. A reception needs stage visibility, sound control and a dinner flow that does not collide with the entry. Haldi and Mehndi usually want daylight and open movement. Write down the ritual first, then compare how each venue would place it."
        },
        {
          "type": "list",
          "text": "Four questions that matter more than the label:",
          "items": [
            "Will the ceremony and the meal happen in the same space, or will guests move between the hall and the lawn?",
            "How will older guests reach their seats, and where will they wait during a changeover?",
            "Is the meal seated, buffet or live-counter, and how does that change the room layout?",
            "What happens to the plan if the weather turns on the event day?"
          ]
        },
        {
          "type": "heading",
          "text": "Visit at the hour you will actually host"
        },
        {
          "type": "paragraph",
          "text": "A hall that feels spacious at noon can feel different at 8 pm with lighting, sound and a full dining floor. Visit near the function hour and look at entry, parking coordination, washroom access and where the family will stand for photographs. For a lawn function, ask where guests gather if it rains."
        },
        {
          "type": "heading",
          "text": "Compare the written summary, not just the tour"
        },
        {
          "type": "paragraph",
          "text": "After two visits, memory blurs. Ask each venue to put the date, space, timing window, vendor rules and payment steps in writing. A venue that answers clearly before the advance is usually easier to coordinate later. At Dev Palace, availability and arrangements are confirmed by the venue team directly, so the website enquiry starts a conversation rather than locking a date."
        },
        {
          "type": "paragraph",
          "text": "The best choice is the one that keeps your family present in the ceremony instead of managing the room."
        }
      ],
      "published": true,
      "publishedAt": "2026-12-04T04:30:00.000Z",
      "updatedAt": "2026-12-04T04:30:00.000Z",
      "seoTitle": "Marriage Hall vs Banquet Hall in Gorakhpur | DEV PALACE",
      "seoDescription": "Compare marriage halls and banquet halls in Gorakhpur by ritual, meal style, guest movement and the questions to ask before an advance.",
      "revision": 1
    },
    {
      "id": "blog-engagement-reception-one-venue",
      "slug": "engagement-and-reception-venue-gorakhpur",
      "title": "Engagement and Reception at One Venue: Planning the Evening",
      "excerpt": "A practical way to sequence the ring exchange, dinner and reception when both functions share one date and one guest list.",
      "category": "Celebration Planning",
      "authorName": "Dev Palace Editorial",
      "readTimeMinutes": 5,
      "featuredImageId": "media-ring-box-marigolds",
      heroImageId: "media-mehndi-lounge",
      "blocks": [
        {
          "type": "paragraph",
          "text": "Some families host the engagement and the reception on the same evening; others keep them on separate dates. Both can work at one venue, but the plan changes depending on whether guests are arriving for a short ceremony or staying for a full dinner."
        },
        {
          "type": "heading",
          "text": "One evening or two functions?"
        },
        {
          "type": "paragraph",
          "text": "Start with the guest list. If the same people will attend both, a single evening avoids a second round of travel and coordination. If the engagement is a smaller family moment, it may fit earlier in the day or on a separate date, with the reception reserved for the larger gathering. The venue team needs both possibilities before confirming availability."
        },
        {
          "type": "heading",
          "text": "Give the ring exchange a clear focal point"
        },
        {
          "type": "paragraph",
          "text": "The engagement ceremony is short, so the room should not make guests guess where to look. Confirm where the couple will stand, how the stage or seating will be arranged, and whether the photographer has a clear line of sight. If the reception setup follows immediately, ask how the changeover will happen without making guests wait in the same room."
        },
        {
          "type": "heading",
          "text": "Plan dinner around the ceremony"
        },
        {
          "type": "list",
          "text": "A simple sequence to discuss during the walkthrough:",
          "items": [
            "Guest arrival and welcome, with a clear entry point",
            "Ring exchange or engagement ritual, with seating for elders",
            "Photographs while the dining area is prepared",
            "Dinner and reception, with a defined time for the family entry"
          ]
        },
        {
          "type": "paragraph",
          "text": "The goal is not to fill every minute. It is to avoid a gap where guests are standing while the family is still taking photographs. Ask the venue team how the spaces can be handed over and how sound will be managed between the two parts of the evening."
        },
        {
          "type": "heading",
          "text": "What to confirm before you compare venues"
        },
        {
          "type": "list",
          "text": "Take these answers in writing:",
          "items": [
            "Whether the engagement and reception can be hosted on the same date",
            "The timing window for setup, ceremony and dinner",
            "How outside vendors such as decorators or photographers are coordinated",
            "Where elderly guests can sit during the changeover",
            "How a weather change affects an outdoor reception plan"
          ]
        },
        {
          "type": "paragraph",
          "text": "An engagement and a reception are different in pace even when they share a roof. Choose a venue that can explain the changeover plainly, and keep the family's attention on the couple rather than on logistics."
        }
      ],
      "published": true,
      "publishedAt": "2026-12-03T10:00:00.000Z",
      "updatedAt": "2026-12-03T10:00:00.000Z",
      "seoTitle": "Engagement & Reception Venue Gorakhpur | DEV PALACE",
      "seoDescription": "Plan an engagement and reception at one Gorakhpur venue: ring-exchange focus, dinner timing, changeover and questions for the walkthrough.",
      "revision": 1
    },
    {
      "id": "blog-baby-shower-venue-checklist",
      "slug": "baby-shower-venue-checklist-gorakhpur",
      "title": "Baby Shower Venue Checklist for Gorakhpur Families",
      "excerpt": "What to compare for a daytime baby shower: seating comfort, shade, food flow, photography and a simple plan for elderly guests.",
      "category": "Celebration Planning",
      "authorName": "Dev Palace Editorial",
      "readTimeMinutes": 4,
      "featuredImageId": "media-pink-floral-stage",
      heroImageId: "media-haldi-courtyard",
      "blocks": [
        {
          "type": "paragraph",
          "text": "A baby shower is usually a daytime function with a mixed guest list — grandparents, young parents, children and friends who may arrive at different times. That makes comfort and movement more important than a large stage."
        },
        {
          "type": "heading",
          "text": "Start with the guest mix"
        },
        {
          "type": "paragraph",
          "text": "Write down how many guests are likely, including children, and who will need a seat close to the entrance. Parents-to-be may prefer a quieter corner for greetings and photographs, while older guests need shade and an easy route to the dining area. Share this picture with the venue before you discuss decor."
        },
        {
          "type": "heading",
          "text": "Choose shade first, then the room"
        },
        {
          "type": "paragraph",
          "text": "If the plan is a lawn function, visit at the same hour you expect to host and look at where shade falls. An air-conditioned hall can be the better choice for a summer afternoon or a guest list that includes very young children. At Dev Palace, both an indoor hall and an open-air lawn are available; the right format depends on the date and weather."
        },
        {
          "type": "heading",
          "text": "Keep the food and gift flow simple"
        },
        {
          "type": "list",
          "text": "Questions that prevent bottlenecks:",
          "items": [
            "Where will guests keep gifts while they eat?",
            "Will the meal be seated, buffet or a mix, and where does the queue form?",
            "Can the cake or dessert moment happen without blocking the dining area?",
            "Is there a comfortable place for the parents-to-be to sit between greetings?"
          ]
        },
        {
          "type": "heading",
          "text": "Photography without a long pause"
        },
        {
          "type": "paragraph",
          "text": "A baby shower often has a short formal moment — a name reveal, a blessing or a family photograph. Confirm where that moment will happen and how the seating can be adjusted afterwards. If the photographer needs a clean background, ask whether the venue can clear a corner without moving guests out of the room."
        },
        {
          "type": "heading",
          "text": "Visit the venue with a short checklist"
        },
        {
          "type": "list",
          "text": "Take these points to the walkthrough:",
          "items": [
            "Entry and parking coordination for a daytime event",
            "Seating for elderly guests and space for prams or children",
            "Indoor backup if the function is planned on the lawn",
            "Timing for setup and wind-down",
            "Who coordinates food, cake and photography"
          ]
        },
        {
          "type": "paragraph",
          "text": "No checklist replaces a conversation with the venue team. Ask for the arrangements in writing, keep the guest list realistic, and choose a space where the family can enjoy the function without managing the room."
        }
      ],
      "published": true,
      "publishedAt": "2026-11-30T09:15:00.000Z",
      "updatedAt": "2026-11-30T09:15:00.000Z",
      "seoTitle": "Baby Shower Venue Checklist Gorakhpur | DEV PALACE",
      "seoDescription": "A practical baby shower venue checklist for Gorakhpur families: guest comfort, shade, gift and food flow, photography and questions to ask.",
      "revision": 1
    }
  ];

  const blogs: BlogPost[] = [
    {
      id: 'blog-planning-enquiry',
      slug: 'how-to-plan-your-banquet-venue-enquiry-in-gorakhpur',
      title: 'How to Prepare for a Banquet Hall Walkthrough in Gorakhpur',
      excerpt:
        'A practical checklist of questions, date flexibility, and guest-flow considerations before visiting Dev Palace for your family celebration.',
      category: 'Venue Guidance',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 4,
      featuredImageId: 'media-hall-group-portrait',
      heroImageId: 'media-hero-hall',
      blocks: [
        {
          type: 'paragraph',
          text: 'Choosing a banquet hall begins long before decor sketches or invitation cards. Having two or three preferred dates, a realistic guest range, and clarity on whether your gathering fits best indoors or outdoors makes your first venue visit far more productive.',
        },
        {
          type: 'heading',
          text: '1. Match the Space to Time of Day and Season',
        },
        {
          type: 'paragraph',
          text: 'In Gorakhpur, daytime ceremonies and winter evenings bring very different comfort needs. Air-conditioned indoor halls help keep summer guests comfortable, while open-air lawns offer generous movement for evening receptions and morning rituals.',
        },
        {
          type: 'heading',
          text: '2. Confirm All Logistics Directly with Management',
        },
        {
          type: 'paragraph',
          text: 'Every family celebration has unique requirements. During your walkthrough at Dev Palace, confirm entry access, parking coordination, timing windows, and catering policies directly with the venue team so there are no surprises later.',
        },
      ],
      published: true,
      publishedAt: ts,
      updatedAt: ts,
      seoTitle: 'Banquet Hall Walkthrough Guide Gorakhpur | DEV PALACE',
      seoDescription:
        'Practical guidance for preparing dates, space preferences, and questions before visiting Dev Palace in Gorakhpur.',
      revision: 1,
    },
    {
      id: 'blog-indoor-vs-open-air',
      slug: 'choosing-between-ac-hall-and-open-air-lawn',
      title: 'AC Banquet Hall vs. Open-Air Lawn: Choosing the Right Format',
      excerpt:
        'Comparing indoor climate-controlled comfort with open-sky celebration grounds for weddings, Haldi, Mehndi, and milestone dinners.',
      category: 'Celebration Spaces',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 3,
      featuredImageId: 'media-celebration-canopy',
      heroImageId: 'media-open-lawn',
      blocks: [
        {
          type: 'paragraph',
          text: 'Families often wonder whether to reserve an enclosed air-conditioned banquet hall or an open-air lawn. The best answer depends on the ceremony ritual, guest demographics, and weather expectations for your chosen month.',
        },
        {
          type: 'list',
          text: 'Key factors to weigh during your visit:',
          items: [
            'Comfort for elderly guests and young children during peak summer or winter temperatures',
            'Daylight needs for Haldi and Mehndi gatherings versus evening lighting for receptions',
            'Ease of dining layout and stage visibility for your expected gathering size',
          ],
        },
        {
          type: 'paragraph',
          text: 'Send an enquiry with your preferred event type and date so our team can walk you through both space options in person.',
        },
      ],
      published: true,
      publishedAt: ts,
      updatedAt: ts,
      seoTitle: 'AC Banquet Hall vs. Open-Air Lawn | DEV PALACE Gorakhpur',
      seoDescription:
        'Understand when an indoor air-conditioned hall or an open-air lawn fits your wedding or family celebration in Gorakhpur.',
      revision: 1,
    },
    {
      id: 'blog-booking-checklist',
      slug: 'banquet-hall-booking-checklist-gorakhpur-families',
      title: 'Banquet Hall Booking Checklist for Gorakhpur Families',
      excerpt:
        'A date-first checklist for comparing banquet halls in Gorakhpur, from guest flow and elder comfort to the questions that belong in writing before an advance.',
      category: 'Venue Guidance',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 5,
      featuredImageId: 'media-gold-white-display',
      heroImageId: 'media-hero-hall',
      blocks: [
        {
          type: 'paragraph',
          text: 'Most booking regrets come from questions that were never asked, not from a bad venue. Gorakhpur families often compare three or four banquet halls in a week during wedding season, and small differences in timing, entry and dining flow matter more than the lobby photograph.',
        },
        {
          type: 'heading',
          text: '1. Fix the function, then the date',
        },
        {
          type: 'paragraph',
          text: 'Write down the ritual, the expected guest range and whether the meal is seated or buffet. A Haldi morning, a Sangeet evening and a wedding reception need different layouts. Two or three possible dates give the venue room to suggest the hall or lawn instead of forcing one option.',
        },
        {
          type: 'heading',
          text: '2. Tour the space at the same time of day',
        },
        {
          type: 'paragraph',
          text: 'A hall that feels calm at 11 am may be warm and crowded at 8 pm. Visit near the hour your function will actually run, and look at entry, parking coordination and where elders will sit. If the lawn is part of the plan, ask how a weather change is handled.',
        },
        {
          type: 'list',
          text: 'Put these in writing before paying any advance:',
          items: [
            'Setup and wind-down timings, including vendor access',
            'Whether outside catering or décor vendors are permitted',
            'Parking and baraat arrival coordination',
            'What is included in the agreed arrangement — and what is not',
          ],
        },
        {
          type: 'paragraph',
          text: 'A short written summary prevents most misunderstandings later. At Dev Palace, date availability and arrangements are confirmed directly by the venue team, so treat the enquiry form as the start of that conversation rather than a reservation.',
        },
      ],
      published: true,
      publishedAt: ts,
      updatedAt: ts,
      seoTitle: 'Banquet Hall Booking Checklist | DEV PALACE Gorakhpur',
      seoDescription:
        'A practical date-first checklist for comparing banquet halls in Gorakhpur: timing, elder comfort, vendor rules and what to confirm in writing.',
      revision: 1,
    },
    {
      id: 'blog-haldi-home-vs-venue',
      slug: 'haldi-at-home-or-venue-gorakhpur',
      title: 'Haldi at Home or at a Venue? Planning for Gorakhpur Families',
      excerpt:
        'A practical comparison of hosting Haldi at home versus at a Khorabar banquet venue, covering space, weather, elder comfort and photography.',
      category: 'Celebration Planning',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 4,
      featuredImageId: 'media-ganesha-shrine',
      heroImageId: 'media-haldi-courtyard',
      blocks: [
        {
          type: 'paragraph',
          text: 'A Haldi ceremony is intimate by design, which is why many families first consider hosting it at home. The decision usually comes down to how many guests can move comfortably, where the photos will happen, and what the family will do if the weather changes.',
        },
        {
          type: 'heading',
          text: 'When hosting at home works',
        },
        {
          type: 'paragraph',
          text: 'A home Haldi suits a small guest list, a short function and a family that does not mind rearranging furniture. The ritual stays close to familiar rooms, and travel is minimal for elders. The trade-off is space: henna artists, catering, music and parking all compete for the same limited areas.',
        },
        {
          type: 'heading',
          text: 'When a venue makes more sense',
        },
        {
          type: 'paragraph',
          text: 'A venue helps when the guest list grows, when outstation relatives are staying nearby, or when the family wants a defined start and finish. At Dev Palace, the open-air lawn is the natural daytime setting, with the air-conditioned hall as a weather backup when available. Both need to be visited before you decide.',
        },
        {
          type: 'list',
          text: 'Questions to settle before choosing:',
          items: [
            'How many guests will actually attend, including children?',
            'Is the ritual in the morning or afternoon, and for how long?',
            'Where will older guests sit, and is the seating shaded?',
            'Who is coordinating food, henna artists and photography?',
          ],
        },
        {
          type: 'paragraph',
          text: 'There is no universal answer. Choose the setting that keeps the family present in the ritual instead of managing the space.',
        },
      ],
      published: true,
      publishedAt: ts,
      updatedAt: ts,
      seoTitle: 'Haldi at Home or Venue in Gorakhpur | DEV PALACE',
      seoDescription:
        'Compare a home Haldi with a banquet venue in Khorabar, Gorakhpur: space, shade, elder comfort, food and weather backup.',
      revision: 1,
    },
    {
      id: 'blog-rampur-tiraha-directions',
      slug: 'banquet-hall-near-rampur-tiraha-khorabar-directions',
      title: 'Finding a Banquet Hall Near Rampur Tiraha, Khorabar: Directions Guide',
      excerpt:
        'How to describe the Dev Palace location to guests and drivers using the Rampur Tiraha and Sanskriti Public School landmark, plus what to confirm before arrival.',
      category: 'Local Guide',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 3,
      featuredImageId: 'media-wedding-entrance-night',
      heroImageId: 'media-open-lawn',
      blocks: [
        {
          type: 'paragraph',
          text: 'When guests are arriving from different parts of Gorakhpur, the venue landmark matters more than a street number. Dev Palace is at Rampur Tiraha in Khorabar, near Sanskriti Public School & Engineering College. That single sentence is usually enough for a driver to find the turn.',
        },
        {
          type: 'heading',
          text: 'Use the landmark, not an unverified pin',
        },
        {
          type: 'paragraph',
          text: 'Search for Dev Palace, Rampur Tiraha, Khorabar in Google Maps and share the same landmark with anyone travelling separately. If the map pin looks uncertain, call the venue rather than guessing a lane. For a baraat or a large group, confirm the entry point and parking coordination with the team before the function.',
        },
        {
          type: 'heading',
          text: 'What outstation guests should know',
        },
        {
          type: 'list',
          text: 'A short arrival note can include:',
          items: [
            'The venue name and the Rampur Tiraha landmark',
            'The Khorabar side of Gorakhpur, on the Deoria Road corridor',
            'The enquiry number for last-minute directions',
            'The confirmed entry point for the function',
          ],
        },
        {
          type: 'paragraph',
          text: 'Families travelling from Deoria, Basti or other nearby districts often ask for a simple route description. Keep it to the landmark and the corridor rather than inventing distances. If you are planning a visit, send a date enquiry first so the venue team can keep time free.',
        },
      ],
      published: true,
      publishedAt: ts,
      updatedAt: ts,
      seoTitle: 'Banquet Hall Near Rampur Tiraha Khorabar | DEV PALACE',
      seoDescription:
        'How to find Dev Palace at Rampur Tiraha, Khorabar, Gorakhpur, and what to confirm with guests and drivers before arrival.',
      revision: 1,
    },
    ...additionalBlogPosts,
  ];

  const seo: SeoSettings = {
    schemaVersion: 1,
    revision: 1,
    siteUrl: SITE_URL,
    defaultTitle: 'DEV PALACE | Banquet Hall in Khorabar, Gorakhpur',
    defaultDescription:
      'DEV PALACE in Khorabar, Rampur Tiraha, Gorakhpur since 2005. Book AC banquet hall & open-air lawn for weddings, Haldi, Mehndi, Sangeet & family events.',
    pages: [
      {
        path: '/',
        title: 'DEV PALACE | Banquet Hall in Khorabar, Gorakhpur',
        description:
          'DEV PALACE in Khorabar, Rampur Tiraha, Gorakhpur since 2005. Book AC banquet hall & open-air lawn for weddings, Haldi, Mehndi, Sangeet & family events.',
        noindex: false,
      },
      {
        path: '/banquet-spaces',
        title: 'AC Banquet Hall & Open-Air Lawn in Khorabar | DEV PALACE',
        description:
          'Compare DEV PALACE indoor AC banquet hall and open-air celebration lawn near Sanskriti Public School, Rampur Tiraha, Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/events',
        title: 'Wedding & Event Celebrations in Gorakhpur | DEV PALACE',
        description:
          'Explore wedding, Haldi, Mehndi, Sangeet, birthday, sagayi, anniversary & party setups at DEV PALACE in Khorabar, Gorakhpur — hosting families since 2005.',
        noindex: false,
      },
      {
        path: '/wedding-venue-in-gorakhpur',
        title: 'Wedding Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Host grand weddings, jaimala & pheras at DEV PALACE near Rampur Tiraha, Khorabar, Gorakhpur. Enquire since-2005 banquet hall & lawn availability.',
        noindex: false,
      },
      {
        path: '/haldi-ceremony-in-gorakhpur',
        title: 'Haldi Ceremony Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Sunlit open-air courtyard & AC banquet hall in Khorabar, Rampur Tiraha, Gorakhpur for marigold-draped Haldi mornings at DEV PALACE. Enquire for dates.',
        noindex: false,
      },
      {
        path: '/mehndi-ceremony-in-gorakhpur',
        title: 'Mehndi Ceremony Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Botanical garden courtyard & shaded lounge seating in Khorabar, Gorakhpur for daytime Mehndi celebrations at DEV PALACE near Engineering College.',
        noindex: false,
      },
      {
        path: '/sangeet-night-in-gorakhpur',
        title: 'Sangeet Night Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Host musical Sangeet nights & stage galas under warm lighting at DEV PALACE near Rampur Tiraha, Khorabar, Gorakhpur. Enquire for AC hall dates.',
        noindex: false,
      },
      {
        path: '/birthday-party-venue-in-gorakhpur',
        title: 'Birthday Party Hall in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Celebrate milestone birthdays & family dinners at DEV PALACE, Rampur Tiraha, Khorabar, Gorakhpur. Check AC banquet hall & lawn availability.',
        noindex: false,
      },
      {
        path: '/anniversary-party-venue-in-gorakhpur',
        title: 'Anniversary Party Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Celebrate a marriage anniversary or silver, golden milestone at DEV PALACE, Rampur Tiraha, Khorabar, Gorakhpur. Enquire about the AC hall and lawn.',
        noindex: false,
      },
      {
        path: '/sagayi-engagement-venue-in-gorakhpur',
        title: 'Engagement & Sagayi Venue in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Host a ring ceremony, sagayi or roka at DEV PALACE near Rampur Tiraha, Khorabar, Gorakhpur. AC hall seating and lawn photographs; check dates.',
        noindex: false,
      },
      {
        path: '/party-hall-in-gorakhpur',
        title: 'Party Hall in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'Book a party hall in Gorakhpur for kitty parties, reunions and family get-togethers at DEV PALACE, Rampur Tiraha, Khorabar. Enquire about dates.',
        noindex: false,
      },
      {
        path: '/gallery',
        title: 'Banquet Hall & Lawn Photo Gallery | DEV PALACE Gorakhpur',
        description:
          'Preview indoor AC banquet hall, open-air celebration lawn & ceremony setups at DEV PALACE near Rampur Tiraha, Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/about',
        title: 'About DEV PALACE (Since 2005) | Khorabar, Gorakhpur',
        description:
          'Learn about DEV PALACE, serving Khorabar & Gorakhpur families since 2005 near Sanskriti Public School & Engineering College, Rampur Tiraha.',
        noindex: false,
      },
      {
        path: '/facilities',
        title: 'Venue Facilities & Access | DEV PALACE Gorakhpur',
        description:
          'Review AC hall comfort, open-air lawn access, walkthrough scheduling & Rampur Tiraha, Khorabar landmark details at DEV PALACE, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/contact',
        title: 'Contact & Directions | DEV PALACE Khorabar, Gorakhpur',
        description:
          'Call 099-368-93530 or get directions to DEV PALACE near Sanskriti Public School & Engineering College, Rampur Tiraha, Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/book-now',
        title: 'Book Banquet Hall Enquiry | DEV PALACE Khorabar, Gorakhpur',
        description:
          'Send an event enquiry or call 099-368-93530 to check wedding, Haldi, Mehndi, Sangeet & party dates at DEV PALACE, Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/blog',
        title: 'Celebration Planning Journal | DEV PALACE Gorakhpur',
        description:
          'Practical venue walkthrough checklists and hall-vs-lawn planning guides for weddings and family events in Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/catering',
        title: 'Catering Enquiries for Banquet Events | DEV PALACE Gorakhpur',
        description:
          'How to discuss catering and dining arrangements for a wedding or family function at DEV PALACE in Khorabar, Gorakhpur.',
        noindex: false,
      },
      {
        path: '/banquet-hall-in-khorabar-gorakhpur',
        title: 'Banquet Hall in Khorabar, Gorakhpur | DEV PALACE',
        description:
          'A local guide to DEV PALACE banquet hall at Rampur Tiraha, Khorabar, Gorakhpur: access, venue formats, directions and answers for planning families.',
        noindex: false,
      },
      {
        path: '/privacy-policy',
        title: 'Privacy Policy | DEV PALACE Banquet Hall Gorakhpur',
        description:
          'How DEV PALACE in Khorabar, Gorakhpur handles enquiry details submitted through the website, and how families can request updates or deletion.',
        noindex: false,
      },
      {
        path: '/terms-and-conditions',
        title: 'Terms & Conditions | DEV PALACE Banquet Hall Gorakhpur',
        description:
          'Website use and venue enquiry terms for DEV PALACE in Khorabar, Rampur Tiraha, Gorakhpur, including how dates and arrangements are confirmed.',
        noindex: false,
      },
      {
        path: '/thank-you',
        title: 'Enquiry Received | DEV PALACE Khorabar, Gorakhpur',
        description: 'Thank you for contacting DEV PALACE in Khorabar, Gorakhpur.',
        noindex: true,
      },
    ],
    redirects: [],
    updatedAt: ts,
  };

  return {
    business,
    contact,
    media,
    spaces,
    events,
    facilities,
    faqs,
    testimonials: [] as TestimonialItem[],
    pages,
    blogs,
    seo,
  };
}

let initializedPromise: Promise<void> | null = null;

export async function ensureDataStoreInitialized(): Promise<void> {
  if (!initializedPromise) {
    initializedPromise = (async () => {
      const baseDir = getDataDir();
      await fs.promises.mkdir(baseDir, { recursive: true });
      if (isVercelRuntime() && !process.env.DATA_DIR?.trim()) {
        for (const relativePath of VERCEL_SEED_FILES) {
          const sourcePath = path.resolve(process.cwd(), 'data-store', relativePath);
          const targetPath = resolveSafeDataPath(relativePath);
          if (fs.existsSync(targetPath)) continue;
          await fs.promises.mkdir(path.dirname(targetPath), { recursive: true });
          await fs.promises.copyFile(sourcePath, targetPath);
        }
      }
      const seed = createInitialData();

      const ensureFile = async <T>(relPath: string, schema: z.ZodType<T>, initialValue: T) => {
        const fullPath = resolveSafeDataPath(relPath);
        if (!fs.existsSync(fullPath)) {
          await writeJsonAtomic(schema, relPath, initialValue, { skipMaintenanceCheck: true });
        }
      };

      await ensureFile('system/schema-version.json', SchemaVersionFileSchema, {
        schemaVersion: 1,
        initializedAt: nowIso(),
        lastVerifiedAt: nowIso(),
      });
      await ensureFile('system/maintenance.json', MaintenanceLockSchema, { active: false });
      await ensureFile('settings/business.json', BusinessSettingsSchema, seed.business);
      await ensureFile('settings/contact.json', ContactSettingsSchema, seed.contact);
      await ensureFile('pages/content.json', PageContentSchema, seed.pages);
      await ensureFile('content/venues.json', z.array(VenueSpaceSchema), seed.spaces);
      await ensureFile('gallery/media.json', z.array(MediaItemSchema), seed.media);
      const existingMedia = await readJson(z.array(MediaItemSchema), 'gallery/media.json').catch(
        () => null,
      );
      if (existingMedia) {
        const sangeetSeedMedia = seed.media.find((m) => m.id === 'media-sangeet-twilight');
        if (sangeetSeedMedia && !existingMedia.some((m) => m.id === 'media-sangeet-twilight')) {
          await writeJsonAtomic(
            z.array(MediaItemSchema),
            'gallery/media.json',
            [...existingMedia, sangeetSeedMedia],
            { skipMaintenanceCheck: true },
          );
        }
      }

      const knownMediaIds = new Set(
        (await readJson(z.array(MediaItemSchema), 'gallery/media.json').catch(() => seed.media)).map(
          (m) => m.id,
        ),
      );

      await ensureFile('content/events.json', z.array(EventOfferingSchema), seed.events);
      // Upgrade existing seeded events to dedicated Haldi, Mehndi, Sangeet, and 4-step Wedding pages
      const existingEvents = await readJson(z.array(EventOfferingSchema), 'content/events.json').catch(
        () => null,
      );
      if (existingEvents) {
        let changed = false;
        const seedById = new Map(seed.events.map((e) => [e.id, e]));
        const enriched = existingEvents.map((ev) => {
          const fallback = seedById.get(ev.id);
          if (!fallback) return ev;
          let next = ev;
          if (!ev.ceremonyFlow || ev.ceremonyFlow.length === 0) {
            next = { ...next, ceremonyFlow: fallback.ceremonyFlow };
            changed = true;
          }
          if (ev.id === 'event-wedding' && (ev.ceremonyFlow?.length ?? 0) < 4) {
            next = {
              ...next,
              summary: fallback.summary,
              ceremonyFlow: fallback.ceremonyFlow,
            };
            changed = true;
          }
          if (
            ev.id === 'event-haldi' &&
            (ev.slug === 'haldi-ceremony' || ev.dedicatedPath === '/events/haldi-ceremony')
          ) {
            next = {
              ...next,
              slug: fallback.slug,
              dedicatedPath: fallback.dedicatedPath,
              title: fallback.title,
              summary: fallback.summary,
              description: fallback.description,
              ceremonyFlow: fallback.ceremonyFlow,
            };
            changed = true;
          }
          if (
            ev.id === 'event-mehndi' &&
            (ev.slug === 'mehndi-celebration' ||
              ev.slug === 'mehndi-sangeet' ||
              ev.dedicatedPath === '/events/mehndi-sangeet')
          ) {
            next = {
              ...next,
              slug: fallback.slug,
              dedicatedPath: fallback.dedicatedPath,
              title: fallback.title,
              summary: fallback.summary,
              description: fallback.description,
              ceremonyFlow: fallback.ceremonyFlow,
            };
            changed = true;
          }
          if (ev.id === 'event-birthday' && ev.sortOrder === 2) {
            next = { ...next, sortOrder: fallback.sortOrder };
            changed = true;
          }
          // A photograph removed from the media library must never leave a
          // dangling reference behind: fall back to the seeded photograph.
          if (knownMediaIds.size > 0 && !knownMediaIds.has(next.imageId)) {
            next = { ...next, imageId: fallback.imageId };
            changed = true;
          }
          if (next.heroImageId && !knownMediaIds.has(next.heroImageId)) {
            next = { ...next, heroImageId: undefined };
            changed = true;
          }
          return next;
        });

        const sangeetSeed = seedById.get('event-sangeet');
        if (sangeetSeed && !enriched.some((e) => e.id === 'event-sangeet')) {
          enriched.push(sangeetSeed);
          enriched.sort((a, b) => a.sortOrder - b.sortOrder);
          changed = true;
        }

        if (changed) {
          await writeJsonAtomic(z.array(EventOfferingSchema), 'content/events.json', enriched, {
            skipMaintenanceCheck: true,
          });
        }
      }
      // Repair space / blog photograph references after a media delete.
      const existingSpaces = await readJson(z.array(VenueSpaceSchema), 'content/venues.json').catch(
        () => null,
      );
      if (existingSpaces && knownMediaIds.size > 0) {
        const seedSpaceById = new Map(seed.spaces.map((s) => [s.id, s]));
        let spaceChanged = false;
        const repairedSpaces = existingSpaces.map((sp) => {
          let next = sp;
          if (!knownMediaIds.has(sp.imageId)) {
            next = { ...next, imageId: seedSpaceById.get(sp.id)?.imageId ?? [...knownMediaIds][0] ?? '' };
            spaceChanged = true;
          }
          if (next.heroImageId && !knownMediaIds.has(next.heroImageId)) {
            next = { ...next, heroImageId: undefined };
            spaceChanged = true;
          }
          return next;
        });
        if (spaceChanged) {
          await writeJsonAtomic(
            z.array(VenueSpaceSchema),
            'content/venues.json',
            repairedSpaces.filter((s) => s.imageId),
            { skipMaintenanceCheck: true },
          );
        }
      }

      const existingPosts = await readJson(z.array(BlogPostSchema), 'blogs/posts.json').catch(
        () => null,
      );
      if (existingPosts && knownMediaIds.size > 0) {
        const seedPostById = new Map(seed.blogs.map((b) => [b.id, b]));
        let postChanged = false;
        const repairedPosts = existingPosts.map((post) => {
          let next = post;
          if (!knownMediaIds.has(post.featuredImageId)) {
            const replacement =
              seedPostById.get(post.id)?.featuredImageId ?? [...knownMediaIds][0] ?? '';
            if (replacement) {
              next = { ...next, featuredImageId: replacement };
              postChanged = true;
            }
          }
          if (next.heroImageId && !knownMediaIds.has(next.heroImageId)) {
            next = { ...next, heroImageId: undefined };
            postChanged = true;
          }
          return next;
        });
        if (postChanged) {
          await writeJsonAtomic(
            z.array(BlogPostSchema),
            'blogs/posts.json',
            repairedPosts.filter((p) => p.featuredImageId),
            { skipMaintenanceCheck: true },
          );
        }
      }

      await ensureFile('content/facilities.json', z.array(FacilityItemSchema), seed.facilities);
      await ensureFile('content/faqs.json', z.array(FaqItemSchema), seed.faqs);
      await ensureFile('content/testimonials.json', z.array(TestimonialItemSchema), seed.testimonials);
      await ensureFile('blogs/posts.json', z.array(BlogPostSchema), seed.blogs);
      await ensureFile('seo/settings.json', SeoSettingsSchema, seed.seo);

      // Idempotent Justdial Khorabar, Since 2005, click-to-call, FAQ & hyperlocal SEO migrations for existing data-store files
      const existingBusiness = await readJson(BusinessSettingsSchema, 'settings/business.json').catch(() => null);
      if (existingBusiness) {
        let bizChanged = false;
        const nextBiz = { ...existingBusiness };
        if (existingBusiness.descriptor === 'Banquet Hall & Celebration Venue · Gorakhpur') {
          nextBiz.descriptor = seed.business.descriptor;
          bizChanged = true;
        }
        if (!existingBusiness.landmark.toLowerCase().includes('khorabar')) {
          nextBiz.landmark = seed.business.landmark;
          bizChanged = true;
        }
        if (!existingBusiness.streetAddress) {
          nextBiz.streetAddress = seed.business.streetAddress;
          bizChanged = true;
        }
        if (existingBusiness.establishedYear === '2005' && !existingBusiness.showEstablishedYear) {
          nextBiz.showEstablishedYear = true;
          bizChanged = true;
        }
        if (bizChanged) {
          nextBiz.updatedAt = nowIso();
          await writeJsonAtomic(BusinessSettingsSchema, 'settings/business.json', nextBiz, {
            skipMaintenanceCheck: true,
          });
        }
      }

      const existingContact = await readJson(ContactSettingsSchema, 'settings/contact.json').catch(() => null);
      if (
        existingContact &&
        existingContact.displayPhone === '099-368-93530' &&
        !existingContact.callablePhone &&
        !existingContact.showCallButton
      ) {
        await writeJsonAtomic(
          ContactSettingsSchema,
          'settings/contact.json',
          {
            ...existingContact,
            callablePhone: seed.contact.callablePhone,
            showCallButton: true,
            updatedAt: nowIso(),
          },
          { skipMaintenanceCheck: true },
        );
      }

      const existingFacilities = await readJson(z.array(FacilityItemSchema), 'content/facilities.json').catch(
        () => null,
      );
      if (existingFacilities) {
        const seedFacLandmark = seed.facilities.find((f) => f.id === 'fac-landmark');
        let facChanged = false;
        const nextFacs = existingFacilities.map((f) => {
          if (
            f.id === 'fac-landmark' &&
            seedFacLandmark &&
            (f.title === 'Accessible Gorakhpur Location' || !f.description.toLowerCase().includes('khorabar'))
          ) {
            facChanged = true;
            return { ...f, title: seedFacLandmark.title, description: seedFacLandmark.description };
          }
          return f;
        });
        if (facChanged) {
          await writeJsonAtomic(z.array(FacilityItemSchema), 'content/facilities.json', nextFacs, {
            skipMaintenanceCheck: true,
          });
        }
      }

      const existingFaqs = await readJson(z.array(FaqItemSchema), 'content/faqs.json').catch(() => null);
      if (existingFaqs) {
        let faqChanged = false;
        const seedFaqById = new Map(seed.faqs.map((f) => [f.id, f]));
        const nextFaqs = existingFaqs.map((faq) => {
          const seedMatch = seedFaqById.get(faq.id);
          if (!seedMatch) return faq;
          if (
            faq.id === 'faq-location' &&
            (!faq.question.toLowerCase().includes('khorabar') ||
              !faq.answer.toLowerCase().includes('khorabar'))
          ) {
            faqChanged = true;
            return { ...faq, question: seedMatch.question, answer: seedMatch.answer };
          }
          return faq;
        });
        for (const extraFaq of seed.faqs) {
          if (!nextFaqs.some((f) => f.id === extraFaq.id)) {
            nextFaqs.push(extraFaq);
            faqChanged = true;
          }
        }
        if (faqChanged) {
          nextFaqs.forEach((item, idx) => {
            const match = seedFaqById.get(item.id);
            if (match) item.sortOrder = match.sortOrder;
            else if (item.sortOrder < 1) item.sortOrder = idx + 1;
          });
          nextFaqs.sort((a, b) => a.sortOrder - b.sortOrder);
          await writeJsonAtomic(z.array(FaqItemSchema), 'content/faqs.json', nextFaqs, {
            skipMaintenanceCheck: true,
          });
        }
      }

      const existingPages = await readJson(PageContentSchema, 'pages/content.json').catch(() => null);
      if (existingPages) {
        let pagesChanged = false;
        const nextPages = structuredClone(existingPages);
        if (existingPages.home.heroEyebrow === 'DEV PALACE · GORAKHPUR') {
          nextPages.home.heroEyebrow = seed.pages.home.heroEyebrow;
          pagesChanged = true;
        }
        if (
          existingPages.home.heroSubheadline.startsWith(
            'Thoughtfully hosted weddings, receptions, and family milestones near Rampur Tiraha.',
          )
        ) {
          nextPages.home.heroSubheadline = seed.pages.home.heroSubheadline;
          pagesChanged = true;
        }
        if (existingPages.home.introEyebrow === 'THE VENUE') {
          nextPages.home.introEyebrow = seed.pages.home.introEyebrow;
          pagesChanged = true;
        }
        if (
          existingPages.home.introBody.startsWith(
            'Dev Palace serves families across Gorakhpur as a dedicated banquet and celebration venue.',
          )
        ) {
          nextPages.home.introBody = seed.pages.home.introBody;
          pagesChanged = true;
        }
        if (existingPages.home.ctaBannerHeading === 'Planning a celebration in Gorakhpur?') {
          nextPages.home.ctaBannerHeading = seed.pages.home.ctaBannerHeading;
          nextPages.home.ctaBannerBody = seed.pages.home.ctaBannerBody;
          pagesChanged = true;
        }
        if (
          existingPages.about.lead ===
          'A family-focused banquet and celebration venue in Gorakhpur, Uttar Pradesh.'
        ) {
          nextPages.about.lead = seed.pages.about.lead;
          pagesChanged = true;
        }
        if (
          existingPages.about.storyParagraphs[0]?.startsWith(
            'Dev Palace is dedicated to providing a calm, welcoming venue',
          )
        ) {
          nextPages.about.storyParagraphs[0] = seed.pages.about.storyParagraphs[0];
          pagesChanged = true;
        }
        if (knownMediaIds.size > 0) {
          const slots: Array<keyof typeof nextPages.images> = [
            'galleryHeroImageId',
            'aboutHeroImageId',
            'aboutSecondaryImageId',
          ];
          for (const slot of slots) {
            if (nextPages.images[slot] && !knownMediaIds.has(nextPages.images[slot])) {
              nextPages.images[slot] = '';
              pagesChanged = true;
            }
          }
        }
        if (pagesChanged) {
          nextPages.updatedAt = nowIso();
          await writeJsonAtomic(PageContentSchema, 'pages/content.json', nextPages, {
            skipMaintenanceCheck: true,
          });
        }
      }

      const existingSeo = await readJson(SeoSettingsSchema, 'seo/settings.json').catch(() => null);
      if (existingSeo) {
        let seoChanged = false;
        const nextSeo = structuredClone(existingSeo);
        if (existingSeo.defaultTitle === 'DEV PALACE | Banquet Hall & Celebration Venue in Gorakhpur') {
          nextSeo.defaultTitle = seed.seo.defaultTitle;
          nextSeo.defaultDescription = seed.seo.defaultDescription;
          seoChanged = true;
        }
        const seedSeoByPath = new Map(seed.seo.pages.map((p) => [p.path, p]));
        nextSeo.pages = nextSeo.pages.map((p) => {
          const seedPage = seedSeoByPath.get(p.path);
          if (seedPage && !p.title.toLowerCase().includes('khorabar') && !p.description.toLowerCase().includes('khorabar')) {
            seoChanged = true;
            return { ...p, title: seedPage.title, description: seedPage.description };
          }
          return p;
        });
        for (const seedPage of seed.seo.pages) {
          if (!nextSeo.pages.some((p) => p.path === seedPage.path)) {
            nextSeo.pages.push(seedPage);
            seoChanged = true;
          }
        }
        if (seoChanged) {
          nextSeo.updatedAt = nowIso();
          await writeJsonAtomic(SeoSettingsSchema, 'seo/settings.json', nextSeo, {
            skipMaintenanceCheck: true,
          });
        }
      }

      await fs.promises.mkdir(resolveSafeDataPath('enquiries'), { recursive: true });
      await fs.promises.mkdir(resolveSafeDataPath('media'), { recursive: true });
      await fs.promises.mkdir(resolveSafeDataPath('admin/audit'), { recursive: true });
      await fs.promises.mkdir(resolveSafeDataPath('backups/manual'), { recursive: true });
      await fs.promises.mkdir(resolveSafeDataPath('backups/automatic'), { recursive: true });
    })().catch((err) => {
      // A transient disk/seed failure must not poison this process forever:
      // clear the cached promise so the next request retries initialization.
      initializedPromise = null;
      throw err;
    });
  }
  return initializedPromise;
}

// Repository API
export const SettingsRepository = {
  getBusiness: () => readJson(BusinessSettingsSchema, 'settings/business.json'),
  updateBusiness: (next: BusinessSettings) =>
    mutateJson(BusinessSettingsSchema, 'settings/business.json', (cur) => {
      if (next.revision !== cur.revision) throw new RevisionConflictError();
      return { ...next, revision: cur.revision + 1, updatedAt: nowIso() };
    }),
  getContact: () => readJson(ContactSettingsSchema, 'settings/contact.json'),
  updateContact: (next: ContactSettings) =>
    mutateJson(ContactSettingsSchema, 'settings/contact.json', (cur) => {
      if (next.revision !== cur.revision) throw new RevisionConflictError();
      return { ...next, revision: cur.revision + 1, updatedAt: nowIso() };
    }),
};

export const PageRepository = {
  getPages: () => readJson(PageContentSchema, 'pages/content.json'),
  updatePages: (next: PageContent) =>
    mutateJson(PageContentSchema, 'pages/content.json', (cur) => {
      if (next.revision !== cur.revision) throw new RevisionConflictError();
      return { ...next, revision: cur.revision + 1, updatedAt: nowIso() };
    }),
  getImages: async () => (await readJson(PageContentSchema, 'pages/content.json')).images,
  /**
   * Assigns a CMS photograph to a public page slot. The gallery hero accepts an
   * empty id so the owner can fall back to the featured photograph, while the
   * about/showcase slots need a real photograph.
   */
  setImageSlot: (slot: keyof PageImages, imageId: string) =>
    mutateJson(PageContentSchema, 'pages/content.json', (cur) => {
      const nextImages: PageImages = { ...cur.images, [slot]: imageId };
      return { ...cur, images: nextImages, revision: cur.revision + 1, updatedAt: nowIso() };
    }),
};

export const VenueRepository = {
  listAll: () => readJson(z.array(VenueSpaceSchema), 'content/venues.json'),
  listPublished: async () =>
    (await readJson(z.array(VenueSpaceSchema), 'content/venues.json'))
      .filter((v) => v.published)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  saveAll: (items: VenueSpace[]) =>
    mutateJson(z.array(VenueSpaceSchema), 'content/venues.json', () =>
      items.map((item) => ({ ...item, updatedAt: nowIso() })),
    ),
};

export const EventRepository = {
  listAll: () => readJson(z.array(EventOfferingSchema), 'content/events.json'),
  listPublished: async () =>
    (await readJson(z.array(EventOfferingSchema), 'content/events.json'))
      .filter((e) => e.published)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  saveAll: (items: EventOffering[]) =>
    mutateJson(z.array(EventOfferingSchema), 'content/events.json', () =>
      items.map((item) => ({ ...item, updatedAt: nowIso() })),
    ),
};

export const FacilityRepository = {
  listAll: () => readJson(z.array(FacilityItemSchema), 'content/facilities.json'),
  listPublished: async () =>
    (await readJson(z.array(FacilityItemSchema), 'content/facilities.json'))
      .filter((f) => f.published)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  saveAll: (items: FacilityItem[]) =>
    mutateJson(z.array(FacilityItemSchema), 'content/facilities.json', () => items),
};

export const FaqRepository = {
  listAll: () => readJson(z.array(FaqItemSchema), 'content/faqs.json'),
  listPublished: async () =>
    (await readJson(z.array(FaqItemSchema), 'content/faqs.json'))
      .filter((f) => f.published)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  saveAll: (items: FaqItem[]) =>
    mutateJson(z.array(FaqItemSchema), 'content/faqs.json', () => items),
};

export const TestimonialRepository = {
  listAll: () => readJson(z.array(TestimonialItemSchema), 'content/testimonials.json'),
  listPublished: async () =>
    (await readJson(z.array(TestimonialItemSchema), 'content/testimonials.json')).filter(
      (t) => t.published && t.permissionVerified,
    ),
  saveAll: (items: TestimonialItem[]) =>
    mutateJson(z.array(TestimonialItemSchema), 'content/testimonials.json', () => items),
};

export const GalleryRepository = {
  listAll: () => readJson(z.array(MediaItemSchema), 'gallery/media.json'),
  getById: async (id: string) =>
    (await readJson(z.array(MediaItemSchema), 'gallery/media.json')).find((m) => m.id === id),
  mutateAll: (
    updater: (current: MediaItem[]) => MediaItem[],
    relativePath = 'gallery/media.json',
  ) => mutateJson(z.array(MediaItemSchema), relativePath, updater),
  listPublished: async () =>
    (await readJson(z.array(MediaItemSchema), 'gallery/media.json'))
      .filter((m) => m.published)
      .sort((a, b) => a.sortOrder - b.sortOrder),
  addItem: (item: MediaItem) =>
    mutateJson(z.array(MediaItemSchema), 'gallery/media.json', (cur) => {
      const maxOrder = cur.reduce((max, m) => Math.max(max, m.sortOrder), 0);
      return [...cur, { ...item, sortOrder: maxOrder + 1, updatedAt: nowIso() }];
    }),
  updateMetadata: async (id: string, patch: Partial<MediaItem>): Promise<MediaItem> => {
    const all = await mutateJson(z.array(MediaItemSchema), 'gallery/media.json', (cur) => {
      const idx = cur.findIndex((m) => m.id === id);
      if (idx === -1) throw new Error('Media record not found');
      const next = [...cur];
      next[idx] = { ...cur[idx], ...patch, revision: cur[idx].revision + 1, updatedAt: nowIso() };
      return next;
    });
    const saved = all.find((m) => m.id === id);
    if (!saved) throw new Error('Media record not found after update');
    return saved;
  },
  deleteItems: (ids: string[]) =>
    mutateJson(z.array(MediaItemSchema), 'gallery/media.json', (cur) =>
      cur.filter((m) => !ids.includes(m.id)),
    ),
  updateItem: async (updated: MediaItem): Promise<MediaItem> => {
    const all = await mutateJson(z.array(MediaItemSchema), 'gallery/media.json', (cur) => {
      const idx = cur.findIndex((i) => i.id === updated.id);
      if (idx === -1) throw new Error('Media record not found');
      if (cur[idx].revision !== updated.revision) throw new RevisionConflictError();
      const next = [...cur];
      next[idx] = { ...updated, revision: cur[idx].revision + 1, updatedAt: nowIso() };
      return next;
    });
    const saved = all.find((i) => i.id === updated.id);
    if (!saved) throw new Error('Media record not found after update');
    return saved;
  },
  deleteItem: (id: string) =>
    mutateJson(z.array(MediaItemSchema), 'gallery/media.json', (cur) =>
      cur.filter((i) => i.id !== id),
    ),
};

export const BlogRepository = {
  listAll: () => readJson(z.array(BlogPostSchema), 'blogs/posts.json'),
  listPublished: async () =>
    (await readJson(z.array(BlogPostSchema), 'blogs/posts.json'))
      .filter((b) => b.published)
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)),
  saveAll: (posts: BlogPost[]) =>
    mutateJson(z.array(BlogPostSchema), 'blogs/posts.json', () => posts),
  upsertPost: (post: BlogPost) =>
    mutateJson(z.array(BlogPostSchema), 'blogs/posts.json', (cur) => {
      const idx = cur.findIndex((p) => p.id === post.id);
      if (idx === -1) {
        if (cur.some((p) => p.slug === post.slug)) {
          throw new Error('Another article already uses this slug');
        }
        return [post, ...cur];
      }
      if (cur[idx].revision !== post.revision) throw new RevisionConflictError();
      if (cur.some((p) => p.slug === post.slug && p.id !== post.id)) {
        throw new Error('Another article already uses this slug');
      }
      const next = [...cur];
      next[idx] = { ...post, revision: cur[idx].revision + 1, updatedAt: nowIso() };
      return next;
    }),
  deletePost: (id: string) =>
    mutateJson(z.array(BlogPostSchema), 'blogs/posts.json', (cur) =>
      cur.filter((p) => p.id !== id),
    ),
};

export function validateRedirectRules(rules: RedirectRule[]): void {
  const map = new Map<string, string>();
  for (const r of rules) {
    if (!r.enabled) continue;
    if (r.fromPath === r.toPath) {
      throw new Error(`Redirect loop detected on ${r.fromPath}`);
    }
    if (map.has(r.fromPath)) {
      throw new Error(`Duplicate redirect source path: ${r.fromPath}`);
    }
    map.set(r.fromPath, r.toPath);
  }
  for (const [start] of map) {
    let cur: string | undefined = start;
    const seen = new Set<string>();
    while (cur && map.has(cur)) {
      if (seen.has(cur)) {
        throw new Error(`Redirect cycle detected involving ${cur}`);
      }
      seen.add(cur);
      if (seen.size > 1) {
        throw new Error(`Redirect chain detected starting at ${start}; use direct 1-hop redirects`);
      }
      cur = map.get(cur);
    }
  }
}

export const SeoRepository = {
  get: () => readJson(SeoSettingsSchema, 'seo/settings.json'),
  update: (next: SeoSettings) => {
    validateRedirectRules(next.redirects);
    return mutateJson(SeoSettingsSchema, 'seo/settings.json', (cur) => {
      if (next.revision !== cur.revision) throw new RevisionConflictError();
      return { ...next, revision: cur.revision + 1, updatedAt: nowIso() };
    });
  },
};

export const EnquiryRepository = {
  create: async (record: EnquiryRecord): Promise<EnquiryRecord> => {
    const dt = new Date(record.createdAt);
    const yyyy = String(dt.getUTCFullYear());
    const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const relPath = `enquiries/${yyyy}/${mm}/${record.id}.json`;
    return writeJsonAtomic(EnquiryRecordSchema, relPath, record);
  },
  listAll: async (): Promise<EnquiryRecord[]> => {
    const root = resolveSafeDataPath('enquiries');
    const results: EnquiryRecord[] = [];
    async function walk(dir: string) {
      const entries = await fs.promises.readdir(dir, { withFileTypes: true }).catch(() => []);
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (entry.isFile() && entry.name.endsWith('.json')) {
          const rel = path.relative(getDataDir(), full).replace(/\\/g, '/');
          const rec = await readJson(EnquiryRecordSchema, rel);
          results.push(rec);
        }
      }
    }
    await walk(root);
    return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  findByClientSubmissionId: async (submissionId: string): Promise<EnquiryRecord | null> => {
    if (!submissionId) return null;
    const all = await EnquiryRepository.listAll();
    return all.find((e) => e.clientSubmissionId === submissionId) ?? null;
  },
  findFileById: async (id: string): Promise<string | null> => {
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '');
    if (safeId !== id) return null;
    const root = resolveSafeDataPath('enquiries');
    let found: string | null = null;
    async function walk(dir: string) {
      if (found) return;
      const entries = await fs.promises.readdir(dir, { withFileTypes: true }).catch(() => []);
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          await walk(full);
        } else if (entry.isFile() && entry.name === `${safeId}.json`) {
          found = path.relative(getDataDir(), full).replace(/\\/g, '/');
          return;
        }
      }
    }
    await walk(root);
    return found;
  },
  update: async (
    id: string,
    patch: { status: EnquiryRecord['status']; internalNotes: string; expectedRevision: number },
  ): Promise<EnquiryRecord> => {
    const relPath = await EnquiryRepository.findFileById(id);
    if (!relPath) throw new Error('Enquiry record not found');
    return mutateJson(EnquiryRecordSchema, relPath, (cur) => {
      if (cur.revision !== patch.expectedRevision) throw new RevisionConflictError();
      return {
        ...cur,
        status: patch.status,
        internalNotes: patch.internalNotes,
        updatedAt: nowIso(),
        revision: cur.revision + 1,
      };
    });
  },
  delete: async (id: string): Promise<void> => {
    const relPath = await EnquiryRepository.findFileById(id);
    if (!relPath) throw new Error('Enquiry record not found');
    await withResourceLock(relPath, async () => {
      await fs.promises.unlink(resolveSafeDataPath(relPath));
    });
  },
};

/**
 * Call / WhatsApp taps live in one append-only JSON file per month so the CMS can
 * read a full year of history with a handful of small reads instead of one file
 * per click. The public endpoint is fire-and-forget: analytics must never break
 * a visitor's call button.
 */
const CONTACT_CTA_RETENTION_MONTHS = 14;

function contactCtaRelPath(isoTimestamp: string): string {
  return `analytics/contact-cta/${isoTimestamp.slice(0, 7)}.json`;
}

export const ContactCtaRepository = {
  record: async (event: ContactCtaEvent): Promise<void> => {
    const relPath = contactCtaRelPath(event.createdAt);
    await withResourceLock('analytics/contact-cta', async () => {
      const fullPath = resolveSafeDataPath(relPath);
      let existing: ContactCtaEvent[] = [];
      if (fs.existsSync(fullPath)) {
        existing = await readJson(z.array(ContactCtaEventSchema), relPath).catch(() => []);
      }
      const next = [event, ...existing].slice(0, 5000);
      await fs.promises.mkdir(path.dirname(fullPath), { recursive: true });
      await writeJsonAtomic(z.array(ContactCtaEventSchema), relPath, next, {
        skipMaintenanceCheck: true,
      });
      await pruneContactCtaMonths();
    });
  },
  /** Every stored tap for the current month and the requested lookback window. */
  listSince: async (sinceIso: string): Promise<ContactCtaEvent[]> => {
    const dir = resolveSafeDataPath('analytics/contact-cta');
    const files = await fs.promises.readdir(dir).catch(() => [] as string[]);
    const sinceMonth = sinceIso.slice(0, 7);
    const collected: ContactCtaEvent[] = [];
    for (const file of files.filter((f) => f.endsWith('.json')).sort()) {
      if (file.replace('.json', '') < sinceMonth) continue;
      const events = await readJson(z.array(ContactCtaEventSchema), `analytics/contact-cta/${file}`).catch(
        () => [] as ContactCtaEvent[],
      );
      for (const event of events) {
        if (event.createdAt >= sinceIso) collected.push(event);
      }
    }
    return collected.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
};

async function pruneContactCtaMonths(): Promise<void> {
  const dir = resolveSafeDataPath('analytics/contact-cta');
  const files = (await fs.promises.readdir(dir).catch(() => [] as string[]))
    .filter((f) => /^\d{4}-\d{2}\.json$/.test(f))
    .sort();
  const surplus = files.length - CONTACT_CTA_RETENTION_MONTHS;
  for (const file of files.slice(0, Math.max(0, surplus))) {
    await fs.promises.unlink(path.join(dir, file)).catch(() => undefined);
  }
}

export const AuditRepository = {
  append: async (event: Omit<AuditEvent, 'id' | 'timestamp'>): Promise<void> => {
    const ts = nowIso();
    const day = ts.slice(0, 10);
    const relPath = `admin/audit/${day}.json`;
    const entry: AuditEvent = {
      ...event,
      id: `aud_${crypto.randomUUID().slice(0, 12)}`,
      timestamp: ts,
    };
    await withResourceLock(relPath, async () => {
      const fullPath = resolveSafeDataPath(relPath);
      let existing: AuditEvent[] = [];
      if (fs.existsSync(fullPath)) {
        existing = await readJson(z.array(AuditEventSchema), relPath);
      }
      await writeJsonAtomic(z.array(AuditEventSchema), relPath, [entry, ...existing].slice(0, 500), {
        skipMaintenanceCheck: true,
      });
    });
  },
  listRecent: async (limit = 80): Promise<AuditEvent[]> => {
    const dir = resolveSafeDataPath('admin/audit');
    const files = (await fs.promises.readdir(dir).catch(() => []))
      .filter((f) => f.endsWith('.json'))
      .sort((a, b) => b.localeCompare(a));
    const collected: AuditEvent[] = [];
    for (const file of files) {
      if (collected.length >= limit) break;
      const events = await readJson(z.array(AuditEventSchema), `admin/audit/${file}`).catch(() => []);
      collected.push(...events);
    }
    return collected.slice(0, limit);
  },
};

const BackupManifestSchema = z.object({
  id: z.string(),
  createdAt: z.string(),
  type: z.enum(['manual', 'automatic', 'pre-restore']),
  files: z.record(z.string(), z.unknown()),
});
export type BackupBundle = z.infer<typeof BackupManifestSchema>;

const BACKUP_TARGET_FILES = [
  'settings/business.json',
  'settings/contact.json',
  'pages/content.json',
  'content/venues.json',
  'content/events.json',
  'content/facilities.json',
  'content/faqs.json',
  'content/testimonials.json',
  'gallery/media.json',
  'blogs/posts.json',
  'seo/settings.json',
] as const;

export const BackupService = {
  createBackup: async (type: 'manual' | 'automatic' | 'pre-restore' = 'manual') => {
    const id = `bkp_${new Date().toISOString().replace(/[:.]/g, '-')}_${crypto.randomBytes(3).toString('hex')}`;
    const files: Record<string, unknown> = {};
    for (const rel of BACKUP_TARGET_FILES) {
      const full = resolveSafeDataPath(rel);
      if (fs.existsSync(full)) {
        files[rel] = JSON.parse(await fs.promises.readFile(full, 'utf8'));
      }
    }
    const enquiries = await EnquiryRepository.listAll();
    files['__enquiries__'] = enquiries;

    const bundle: BackupBundle = {
      id,
      createdAt: nowIso(),
      type,
      files,
    };
    const folder = type === 'automatic' ? 'backups/automatic' : 'backups/manual';
    await writeJsonAtomic(BackupManifestSchema, `${folder}/${id}.json`, bundle, {
      skipMaintenanceCheck: true,
    });
    return { id, createdAt: bundle.createdAt, type, itemCount: Object.keys(files).length };
  },
  listBackups: async () => {
    const results: Array<{ id: string; createdAt: string; type: string; fileCount: number }> = [];
    for (const folder of ['backups/manual', 'backups/automatic']) {
      const dir = resolveSafeDataPath(folder);
      const files = (await fs.promises.readdir(dir).catch(() => [])).filter((f) => f.endsWith('.json'));
      for (const f of files) {
        const b = await readJson(BackupManifestSchema, `${folder}/${f}`).catch(() => null);
        if (b) {
          results.push({
            id: b.id,
            createdAt: b.createdAt,
            type: b.type,
            fileCount: Object.keys(b.files).length,
          });
        }
      }
    }
    return results.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  restoreBackup: async (backupId: string) => {
    const safeId = backupId.replace(/[^a-zA-Z0-9_-]/g, '');
    if (safeId !== backupId) throw new Error('Invalid backup ID');

    let bundle: BackupBundle | null = null;
    for (const folder of ['backups/manual', 'backups/automatic']) {
      const candidate = `${folder}/${safeId}.json`;
      if (fs.existsSync(resolveSafeDataPath(candidate))) {
        bundle = await readJson(BackupManifestSchema, candidate);
        break;
      }
    }
    if (!bundle) throw new Error('Backup archive not found');

    // Create safety pre-restore backup before touching live files
    const preBackup = await BackupService.createBackup('pre-restore');

    await writeJsonAtomic(
      MaintenanceLockSchema,
      'system/maintenance.json',
      { active: true, reason: 'Restoring backup', startedAt: nowIso() },
      { skipMaintenanceCheck: true },
    );

    try {
      const schemaByPath: Record<string, z.ZodType<unknown>> = {
        'settings/business.json': BusinessSettingsSchema,
        'settings/contact.json': ContactSettingsSchema,
        'pages/content.json': PageContentSchema,
        'content/venues.json': z.array(VenueSpaceSchema),
        'content/events.json': z.array(EventOfferingSchema),
        'content/facilities.json': z.array(FacilityItemSchema),
        'content/faqs.json': z.array(FaqItemSchema),
        'content/testimonials.json': z.array(TestimonialItemSchema),
        'gallery/media.json': z.array(MediaItemSchema),
        'blogs/posts.json': z.array(BlogPostSchema),
        'seo/settings.json': SeoSettingsSchema,
      };

      for (const [rel, schema] of Object.entries(schemaByPath)) {
        if (bundle.files[rel] !== undefined) {
          const parsed = schema.parse(bundle.files[rel]);
          await writeJsonAtomic(schema, rel, parsed, { skipMaintenanceCheck: true });
        }
      }

      if (Array.isArray(bundle.files['__enquiries__'])) {
        const enquiries = z.array(EnquiryRecordSchema).parse(bundle.files['__enquiries__']);
        for (const enq of enquiries) {
          const dt = new Date(enq.createdAt);
          const yyyy = String(dt.getUTCFullYear());
          const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
          await writeJsonAtomic(EnquiryRecordSchema, `enquiries/${yyyy}/${mm}/${enq.id}.json`, enq, {
            skipMaintenanceCheck: true,
          });
        }
      }
    } finally {
      await writeJsonAtomic(
        MaintenanceLockSchema,
        'system/maintenance.json',
        { active: false },
        { skipMaintenanceCheck: true },
      );
    }

    return { restoredId: safeId, preRestoreBackupId: preBackup.id };
  },
};

export async function getPublicBootstrap(): Promise<PublicSiteBootstrap> {
  const [
    business,
    contact,
    pages,
    spaces,
    events,
    media,
    facilities,
    faqs,
    testimonials,
    blogs,
    seo,
  ] = await Promise.all([
    SettingsRepository.getBusiness(),
    SettingsRepository.getContact(),
    PageRepository.getPages(),
    VenueRepository.listPublished(),
    EventRepository.listPublished(),
    GalleryRepository.listPublished(),
    FacilityRepository.listPublished(),
    FaqRepository.listPublished(),
    TestimonialRepository.listPublished(),
    BlogRepository.listPublished(),
    SeoRepository.get(),
  ]);

  // Public DTOs never expose the raw storage host. Cloud photographs are
  // rewritten to the same-origin /media relay here so server-rendered markup,
  // the RSC hydration payload and JSON-LD all stay first-party.
  const publicMedia = media.map((item) => ({
    ...item,
    url: mediaSrc(item),
    thumbUrl: item.thumbUrl ? mediaThumbSrc(item) : '',
  }));

  return {
    business,
    contact,
    pages,
    spaces,
    events,
    media: publicMedia,
    facilities,
    faqs,
    testimonials,
    blogs,
    seo: {
      siteUrl: getConfiguredSiteUrl() ?? seo.siteUrl,
      defaultTitle: seo.defaultTitle,
      defaultDescription: seo.defaultDescription,
      pages: seo.pages,
    },
  };
}
