import { NextResponse } from 'next/server';
import { AuditRepository, ContactCtaRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';
import type { ContactCtaEvent } from '@/lib/shared/schemas';

export const dynamic = 'force-dynamic';

const RANGE_DAYS: Record<string, number> = {
  today: 1,
  '7d': 7,
  '30d': 30,
  '90d': 90,
  '365d': 365,
};

// Business month/day boundaries (Asia/Kolkata) so "today" matches the venue's day.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function istDayKey(iso: string): string {
  return new Date(new Date(iso).getTime() + IST_OFFSET_MS).toISOString().slice(0, 10);
}

function istDayStartIso(daysAgo: number): string {
  const nowIst = new Date(Date.now() + IST_OFFSET_MS);
  const start = Date.UTC(
    nowIst.getUTCFullYear(),
    nowIst.getUTCMonth(),
    nowIst.getUTCDate() - daysAgo,
  );
  return new Date(start - IST_OFFSET_MS).toISOString();
}

function countByKind(events: ContactCtaEvent[]): { call: number; whatsapp: number } {
  return {
    call: events.filter((e) => e.kind === 'call').length,
    whatsapp: events.filter((e) => e.kind === 'whatsapp').length,
  };
}

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const url = new URL(request.url);
    const rangeKey = url.searchParams.get('range') ?? '30d';
    const windowDays = RANGE_DAYS[rangeKey] ?? RANGE_DAYS['30d'];
    const sinceIso = istDayStartIso(windowDays - 1);
    const events = await ContactCtaRepository.listSince(sinceIso);

    const days: Array<{
      date: string;
      call: number;
      whatsapp: number;
      total: number;
    }> = [];
    for (let offset = windowDays - 1; offset >= 0; offset -= 1) {
      days.push({ date: istDayKey(istDayStartIso(offset)), call: 0, whatsapp: 0, total: 0 });
    }
    const dayIndex = new Map(days.map((day) => [day.date, day]));
    for (const event of events) {
      const day = dayIndex.get(istDayKey(event.createdAt));
      if (!day) continue;
      day[event.kind] += 1;
      day.total += 1;
    }

    const counts = countByKind(events);
    const total = events.length;

    const pageTally = new Map<
      string,
      { pageSlug: string; call: number; whatsapp: number; total: number; lastAt: string }
    >();
    const languageTally = { en: 0, hi: 0 };
    const deviceTally = { mobile: 0, desktop: 0, tablet: 0, unknown: 0 };
    const hourTally = Array.from({ length: 24 }, () => 0);
    for (const event of events) {
      const page = pageTally.get(event.pageSlug) ?? {
        pageSlug: event.pageSlug,
        call: 0,
        whatsapp: 0,
        total: 0,
        lastAt: event.createdAt,
      };
      page[event.kind] += 1;
      page.total += 1;
      if (event.createdAt > page.lastAt) page.lastAt = event.createdAt;
      pageTally.set(event.pageSlug, page);

      languageTally[event.language] += 1;
      deviceTally[event.device] += 1;
      const hourIst = new Date(new Date(event.createdAt).getTime() + IST_OFFSET_MS).getUTCHours();
      hourTally[hourIst] += 1;
    }

    const todayKey = istDayKey(new Date().toISOString());
    const today = dayIndex.get(todayKey) ?? { call: 0, whatsapp: 0, total: 0 };

    return NextResponse.json({
      range: rangeKey,
      windowDays,
      since: sinceIso,
      generatedAt: new Date().toISOString(),
      totals: { call: counts.call, whatsapp: counts.whatsapp, total },
      today: { call: today.call, whatsapp: today.whatsapp, total: today.total },
      days,
      pages: [...pageTally.values()].sort((a, b) => b.total - a.total || b.lastAt.localeCompare(a.lastAt)),
      languages: languageTally,
      devices: deviceTally,
      hours: hourTally,
      recent: events.slice(0, 60),
    });
  } catch (err) {
    return handleApiError(err);
  }
}
