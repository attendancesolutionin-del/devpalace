import { NextResponse } from 'next/server';
import { EnquiryRepository, AuditRepository } from '@/lib/server/jsonStore';
import { requireAdminActor, sanitizeCsvCell } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const all = await EnquiryRepository.listAll();
    const headers = [
      'ID',
      'Created At',
      'Status',
      'Name',
      'Mobile',
      'Email',
      'Event Type',
      'Preferred Date',
      'Guest Count',
      'Venue Preference',
      'Catering Preference',
      'Message',
      'Internal Notes',
    ];
    const rows = all.map((e) =>
      [
        e.id,
        e.createdAt,
        e.status,
        e.name,
        e.mobile,
        e.email,
        e.eventType,
        e.preferredDate,
        e.guestCount,
        e.venuePreference,
        e.cateringPreference,
        e.message,
        e.internalNotes,
      ]
        .map(sanitizeCsvCell)
        .join(','),
    );
    await AuditRepository.append({
      actor: auth.actor,
      action: 'enquiry.export',
      resourceType: 'enquiry',
      resourceId: 'csv',
      result: 'success',
      summary: `Exported ${all.length} enquiry records to CSV`,
    });
    return new NextResponse([headers.join(','), ...rows].join('\n'), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="dev-palace-enquiries.csv"',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Export failed' },
      { status: 400 },
    );
  }
}
