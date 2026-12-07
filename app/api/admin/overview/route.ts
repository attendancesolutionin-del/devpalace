import { NextResponse } from 'next/server';
import {
  AuditRepository,
  BackupService,
  BlogRepository,
  ContactCtaRepository,
  EnquiryRepository,
  EventRepository,
  GalleryRepository,
  SeoRepository,
  VenueRepository,
} from '@/lib/server/jsonStore';
import { getSupabaseHealth, isSupabaseConfigured } from '@/lib/server/mediaStorage';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

/** Start of the current business day in Asia/Kolkata, as an ISO timestamp. */
function istDayStartIso(daysAgo: number): string {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const start = Date.UTC(
    nowIst.getUTCFullYear(),
    nowIst.getUTCMonth(),
    nowIst.getUTCDate() - daysAgo,
  );
  return new Date(start - IST_OFFSET_MS).toISOString();
}

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const [spaces, events, media, blogs, enquiries, seo, backups, supabase, todayClicks] = await Promise.all([
      VenueRepository.listAll(),
      EventRepository.listAll(),
      GalleryRepository.listAll(),
      BlogRepository.listAll(),
      EnquiryRepository.listAll(),
      SeoRepository.get(),
      BackupService.listBackups(),
      getSupabaseHealth(),
      ContactCtaRepository.listSince(istDayStartIso(0)),
    ]);
    return NextResponse.json({
      counts: {
        publishedSpaces: spaces.filter((s) => s.published).length,
        totalSpaces: spaces.length,
        publishedEvents: events.filter((e) => e.published).length,
        publishedMedia: media.filter((m) => m.published).length,
        sampleMediaCount: media.filter((m) => m.isSamplePreview).length,
        unpublishedMedia: media.filter((m) => !m.published).length,
        publishedBlogs: blogs.filter((b) => b.published).length,
        draftBlogs: blogs.filter((b) => !b.published).length,
        newEnquiries: enquiries.filter((e) => e.status === 'new').length,
        totalEnquiries: enquiries.length,
        activeRedirects: seo.redirects.filter((r) => r.enabled).length,
        backupCount: backups.length,
      },
      storage: {
        mediaBackend: isSupabaseConfigured() ? 'Supabase Storage' : 'Persistent Local Store',
        supabaseConfigured: isSupabaseConfigured(),
        supabase,
      },
      contactClicks: {
        todayCall: todayClicks.filter((e) => e.kind === 'call').length,
        todayWhatsapp: todayClicks.filter((e) => e.kind === 'whatsapp').length,
        todayTotal: todayClicks.length,
      },
      recentEnquiries: enquiries.slice(0, 6),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
