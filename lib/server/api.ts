import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ensureDataStoreInitialized, RevisionConflictError } from './jsonStore';
import { validateAdminSession } from './auth';

export function getClientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  if (fwd && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return 'unknown';
}

export function getBearerToken(request: Request): string | undefined {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) return undefined;
  return authHeader.slice(7).trim();
}

export async function requireAdminActor(request: Request): Promise<
  { ok: true; actor: string } | { ok: false; response: NextResponse }
> {
  try {
    const token = getBearerToken(request);
    const session = await validateAdminSession(token);
    if (!session) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Authentication required' }, { status: 401 }),
      };
    }
    // First admin request on a fresh DATA_DIR must seed the JSON store before
    // any repository read; the public site does this in getSiteData, but the
    // owner can open the CMS first after a deploy.
    await ensureDataStoreInitialized();
    return { ok: true, actor: session.actor };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: 'Invalid session' }, { status: 401 }),
    };
  }
}

export function handleApiError(err: unknown): NextResponse {
  if (err instanceof RevisionConflictError) {
    return NextResponse.json({ error: err.message }, { status: 409 });
  }
  // Malformed or empty JSON bodies surface as SyntaxError from request.json().
  // Never echo the parser message; it leaks payload fragments.
  if (err instanceof SyntaxError) {
    return NextResponse.json(
      { error: 'The request could not be read. Please send valid JSON.' },
      { status: 400 },
    );
  }
  if (err instanceof z.ZodError) {
    const raw = err.issues[0]?.message ?? '';
    // Schemas ship friendly messages for real user mistakes; fall back to a
    // generic sentence when Zod's developer-facing default is all we have.
    const isGeneric = raw.length === 0 || /^(invalid input|required|expected)\b/i.test(raw);
    return NextResponse.json(
      { error: isGeneric ? 'Please check the highlighted fields and try again.' : raw },
      { status: 400 },
    );
  }
  if (err instanceof Error) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
  return NextResponse.json({ error: 'Unexpected server error' }, { status: 500 });
}

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export function sanitizeCsvCell(value: string): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const neutralized = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
}
