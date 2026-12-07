import type { Metadata } from 'next';
import AdminRouteClient from '@/components/admin/AdminRouteClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Owner CMS | DEV PALACE',
  description: 'Private content management system for Dev Palace.',
  robots: { index: false, follow: false },
};

// The admin workspace is a fully client-side app (auth token in memory,
// bearer-token API calls). Public pages re-read the JSON store on every
// request, so owner edits are live for the venue site immediately.
export default function AdminRoute() {
  return <AdminRouteClient />;
}
