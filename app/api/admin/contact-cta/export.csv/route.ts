import { NextResponse } from 'next/server';
import { ContactCtaRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor, sanitizeCsvCell } from '@/lib/server/api';
import { contactCtaPageLabel } from '@/lib/contact-analytics-copy';

export const dynamic = 'force-dynamic';

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function istDateTime(iso: string): string {
  const shifted = new Date(new Date(iso).getTime() + IST_OFFSET_MS);
  const pad = (value: number) => String(value).padStart(2, '0');
  return (
    `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())} ` +
    `${pad(shifted.getUTCHours())}:${pad(shifted.getUTCMinutes())}:${pad(shifted.getUTCSeconds())} IST`
  );
}

const DEVICE_LABELS: Record<string, string> = {
  mobile: 'Mobile',
  desktop: 'Desktop',
  tablet: 'Tablet',
  unknown: 'Unknown',
};

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const url = new URL(request.url);
    const rangeDays = Math.min(366, Math.max(1, Number(url.searchParams.get('days')) || 90));
    const sinceIso = new Date(Date.now() - (rangeDays - 1) * 86_400_000).toISOString();
    const events = await ContactCtaRepository.listSince(sinceIso);

    const header = ['Date & time (IST)', 'Button', 'Page', 'URL path', 'Language', 'Device'];
    const rows = events.map((event) =>
      [
        istDateTime(event.createdAt),
        event.kind === 'call' ? 'Phone call' : 'WhatsApp',
        contactCtaPageLabel(event.pageSlug, 'en'),
        event.pageSlug,
        event.language === 'hi' ? 'Hindi' : 'English',
        DEVICE_LABELS[event.device] || event.device,
      ]
        .map(sanitizeCsvCell)
        .join(','),
    );

    // BOM keeps Excel from mangling Hindi labels.
    const csv = `\uFEFF${[header.map(sanitizeCsvCell).join(','), ...rows].join('\r\n')}\r\n`;
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="dev-palace-contact-clicks-${rangeDays}d.csv"`,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
