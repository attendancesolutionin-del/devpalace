import { cookies, headers } from 'next/headers';
import {
  LANGUAGE_COOKIE,
  LANGUAGE_HEADER,
  normalizeLanguage,
  type Language,
} from '@/lib/language';

/**
 * Resolves the language for the current request.
 *
 * The URL is authoritative: the proxy stamps `x-dp-language` for every public
 * request, so `/hi/about` renders Hindi while `/about` renders English no
 * matter what the visitor's cookie says. The cookie is only a fallback for
 * requests the proxy does not see (CMS screens and static assets), which keeps
 * <html lang>, metadata, hreflang and the visible copy in agreement with the
 * canonical URL.
 */
export async function readRequestLanguage(): Promise<Language> {
  const headerStore = await headers();
  const fromUrl = headerStore.get(LANGUAGE_HEADER);
  if (fromUrl) {
    return normalizeLanguage(fromUrl);
  }
  const cookieStore = await cookies();
  return normalizeLanguage(cookieStore.get(LANGUAGE_COOKIE)?.value);
}
