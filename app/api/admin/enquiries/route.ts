import { NextResponse } from 'next/server';
import { EnquiryRepository } from '@/lib/server/jsonStore';
import { handleApiError, requireAdminActor } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const auth = await requireAdminActor(request);
  if (!auth.ok) return auth.response;
  try {
    const all = await EnquiryRepository.listAll();
    const url = new URL(request.url);
    const statusFilter = url.searchParams.get('status') ?? 'all';
    const search = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    const page = Math.max(1, Number(url.searchParams.get('page')) || 1);
    const pageSize = Math.min(50, Math.max(5, Number(url.searchParams.get('pageSize')) || 15));

    const filtered = all.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (search) {
        const haystack = `${item.name} ${item.mobile} ${item.eventType} ${item.preferredDate} ${item.message}`.toLowerCase();
        if (!haystack.includes(search)) return false;
      }
      return true;
    });

    const start = (page - 1) * pageSize;
    return NextResponse.json({
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
