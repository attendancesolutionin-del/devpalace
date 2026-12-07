import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { ContactCtaClickInputSchema, type ContactCtaEvent } from '@/lib/shared/schemas';
import { AuditRepository, ContactCtaRepository, ensureDataStoreInitialized } from '@/lib/server/jsonStore';
import { checkRateLimit } from '@/lib/server/auth';
import { getClientIp, handleApiError } from '@/lib/server/api';

export const dynamic = 'force-dynamic';

function deviceFromRequest(request: Request): ContactCtaEvent['device'] {
  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  if (!ua) return 'unknown';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(ua)) return 'mobile';
  return 'desktop';
}

/** Page slugs come from the visitor's browser; keep them tidy and bounded. */
function normalizeSlug(raw: string): string {
  let value = raw.split('?')[0].split('#')[0];
  if (!value.startsWith('/')) value = `/${value}`;
  if (value === '/hi' || value.startsWith('/hi/')) value = value.slice(3) || '/';
  value = value.replace(/\/{2,}/g, '/');
  if (value.length > 1) value = value.replace(/\/+$/, '');
  return value.slice(0, 120) || '/';
}

/**
 * Records one call / WhatsApp tap from the public website. The public site fires
 * this alongside opening `tel:` / `wa.me`, so it answers immediately and never
 * blocks the visitor. Taps from the CMS itself are ignored.
 */
export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`cta:${ip}`, 120, 60 * 1000)) {
      return NextResponse.json({ recorded: false }, { status: 429 });
    }

    const parsed = ContactCtaClickInputSchema.parse(await request.json());
    const pageSlug = normalizeSlug(parsed.pageSlug);
    if (pageSlug.startsWith('/admin')) {
      return NextResponse.json({ recorded: false }, { status: 202 });
    }

    await ensureDataStoreInitialized();
    const event: ContactCtaEvent = {
      id: `cta_${crypto.randomUUID().slice(0, 12)}`,
      kind: parsed.kind,
      pageSlug,
      language: parsed.language,
      device: deviceFromRequest(request),
      createdAt: new Date().toISOString(),
    };
    await ContactCtaRepository.record(event);
    await AuditRepository.append({
      actor: 'public-visitor',
      action: `contact.${event.kind}`,
      resourceType: 'contact-cta',
      resourceId: event.id,
      result: 'success',
      summary: `${event.kind === 'call' ? 'Call' : 'WhatsApp'} tap from ${pageSlug}`.slice(0, 240),
    }).catch(() => undefined);

    return NextResponse.json({ recorded: true }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
