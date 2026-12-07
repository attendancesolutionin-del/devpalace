# DEV PALACE — Banquet Hall & Celebration Venue, Gorakhpur

Official website and owner CMS for DEV PALACE, a banquet hall and celebration venue in
Khorabar, Gorakhpur (Uttar Pradesh).

## Stack

- **Next.js 16.5.0** (App Router, Turbopack, `proxy.ts`)
- **React 19** + **TypeScript**
- **Tailwind CSS 4** (CSS-first `@theme` config)
- Owner CMS backed by a persistent JSON store (`DATA_DIR`), with optional Supabase Storage for media

## Project structure

```
app/                       # App Router: thin routes that compose public pages
  page.tsx                 # Home
  about/ gallery/ facilities/ catering/ contact/ book-now/ privacy-policy/ terms-and-conditions/ thank-you/
  banquet-spaces/          # List + [slug] detail (404 for unknown slugs)
  events/                  # List + [slug] detail (301 to dedicated path when CMS assigns one)
  banquet-hall-in-khorabar-gorakhpur/   # Local SEO landing pages
  wedding-venue-in-gorakhpur/ haldi-ceremony-in-gorakhpur/
  mehndi-ceremony-in-gorakhpur/ sangeet-night-in-gorakhpur/
  birthday-party-venue-in-gorakhpur/
  blog/                    # List + [slug] article (404 for unknown/unpublished posts)
  admin/                   # Owner CMS (client workspace, noindex)
  api/                     # Route handlers (public, auth, admin) – not indexed
  sitemap.ts               # Dynamic sitemap from published CMS content
  robots.ts                # Crawl rules + AI crawler policy from CMS
  manifest.ts              # Web app manifest (name, colours, start URL)
  llms.txt/route.ts        # Structured site summary for AI/LLM crawlers
  llms-full.txt/route.ts   # Full crawlable page text, facts and FAQs for AI answers
  layout.tsx               # Fonts, metadataBase, defaults, viewport
  error.tsx global-error.tsx not-found.tsx   # no root loading.tsx on purpose (see SEO notes)
  globals.css              # Tailwind 4 tokens + event-theme palettes
components/
  public/
    layout/                # SiteHeader, SiteFooter, PublicShell, PageFade
    ui/                    # BrandUi, MotionPrimitives, LightboxModal
    forms/                 # EnquiryForm
    pages/                 # Route-level page components (HomePage, GalleryPage, …)
    events/                # PaletteSwatches (event-theme UI)
  admin/                   # CMS auth gate, workspace and editors
lib/
  seo.ts                   # Metadata + Schema.org @graph builders
  seo-content.ts seo-keywords.ts location-content.ts venue-links.ts
  events.ts                # Event path resolution (dedicated vs /events/[slug])
  app-nav.tsx              # AppLink/useRouter compatibility over next/link
  language.ts i18n.tsx     # Language cookie, provider and client hook
  *-hi.ts                  # Reviewed Hindi copy for pages, events, spaces, media and SEO
  server/                  # JSON store, auth, media storage, session helpers
    page-guards.ts         # notFound()/canonical-path guards for dynamic routes
  shared/schemas.ts        # Zod schemas shared by client and server
config/
  site.ts                  # NAV_ITEMS + dedicated event route map
  eventThemes.ts           # Event-theme palettes and gradients
data-store/                # Persistent JSON content (DATA_DIR in production)
public/
  images/                  # Venue photography (legacy /src/assets URLs 301 here)
docs/                      # Internal design notes (kept out of public/ so they are never served)
proxy.ts                   # Language rewrites (/hi) + dp_language cookie
next.config.ts            # Security headers, cache policy and canonical-host 301s
```

## Scripts

```bash
npm install
npm run dev      # next dev
npm run build    # next build (Turbopack)
npm run start    # next start
npm run lint     # tsc --noEmit
```

## Languages

- English is the default. The header language menu switches the whole site to Hindi
  without a reload and persists the preference in the `dp_language` cookie.
- Both languages use the same canonical URLs. The server reads the cookie for the
  initial `<html lang>`, page metadata and page copy, so there is no redirect and no
  duplicate Hindi URL set.
- English and Hindi route copy live in dedicated reviewable modules (`lib/site-copy.ts`,
  `lib/event-page-content.ts`, `lib/event-faqs.ts`, `lib/location-content-hi.ts`,
  `lib/blog-hi.ts`, `lib/spaces-hi.ts`, `lib/media-hi.ts`, `lib/seo-hi.ts`).
- Because Googlebot does not send the visitor cookie, it sees the English server
  response. If Hindi pages need their own search index, that requires a separate `/hi`
  route tree with `hreflang`; the current cookie switch is a visitor-experience feature.

## SEO features

- Per-route `generateMetadata` (title, description, canonical, keywords, OpenGraph,
  Twitter, geo tags) driven by CMS SEO overrides, with route-specific keyword clusters
  and a distinct canonical path for every indexable page
- Server-rendered content on every public page (no client-only rendering), plus a
  `SeoDeepContent` section that adds unique long-form guidance to core routes and
  celebration-specific FAQs on each dedicated event page
- Schema.org `@graph` JSON-LD on every indexable page: `Organization`, `WebSite`,
  `EventVenue`/`LocalBusiness`, page-type entities, `BreadcrumbList`, and `FAQPage`
  only where FAQs are actually visible (`/`, the Khorabar guide and dedicated event pages)
- A unique local landing page at `/banquet-hall-in-khorabar-gorakhpur` for Khorabar /
  Rampur Tiraha / near-me searches, linked from the footer
- Dynamic `sitemap.xml` from published pages/spaces/events/posts with image entries,
  plus a `robots.txt` that blocks private routes, permits AI crawlers and advertises it
- `app/llms.txt` and `app/llms-full.txt` — Markdown-structured venue summaries with
  every indexable URL, verified facts, published page text and FAQs, plus explicit
  notes on what the site does not publish (no invented pricing, ratings or capacity)
- Legacy `/events/<slug>` URLs 301 at the routing layer to their dedicated occasion
  pages; the disabled catering page returns a real 404 instead of a soft 200. A root
  `loading.tsx` is intentionally absent because its streaming fallback would flush a
  200 shell before `notFound()` or a redirect can set the response status
- Canonical URLs use `APP_URL` when configured, otherwise Vercel's production
  project URL, so metadata, sitemap and robots point to the deployed site. The
  local fallback is `https://devpalace.vercel.app`.
- Self-hosted `next/font` fonts (Cormorant Garamond, Manrope, JetBrains Mono) and
  dimensioned images to reduce layout shift

## Media library & Supabase Storage

The owner CMS includes a full media library under **Admin → Media & Gallery**:

- Multi-file drag-and-drop uploads, search, category/visibility filters, bulk publish, hide,
  feature, and delete, plus an edit drawer for alt text, caption, category and focal point
- Every upload is auto-rotated, capped at 2400px, converted to WebP (quality 82), and given a
  720px WebP thumbnail. Supabase objects live under `gallery/<category>/<uuid>.webp`; local
  fallbacks live in `DATA_DIR/media`
- Page, space, event and journal editors use one shared photograph picker, and the Gallery and
  About heroes have dedicated image slots under **Pages & FAQs**
- Deleting a photograph is blocked while any page slot still references it; the admin lists the
  exact slots so they can be reassigned first. Bundled `/public/images` assets are never deleted
- Public Supabase objects are served through the same-origin `/media/...` relay, so Next.js still
  resizes and caches them (responsive WebP) and the bucket URL stays out of the markup

To enable cloud storage, create a **public** Supabase Storage bucket, then set
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` and `SUPABASE_BUCKET` in `.env.local` and restart.
Without those values the library keeps working with the local `DATA_DIR` fallback.

## Call & WhatsApp click tracking

Every call and WhatsApp button on the public site reports its tap to `POST /api/public/contact-cta`
before the `tel:` / `wa.me` link opens, so `Admin → Call & WhatsApp Clicks` can show the owner:

- How many times each button was tapped, today and over 7 / 30 / 90 / 365 days
- The exact date and time of each tap (India Standard Time), with a day-by-day chart
- Which page the visitor was on, the language they were browsing in, and their device type
- A CSV export of the raw log for offline follow-up

Events are stored per month in `analytics/contact-cta/<YYYY-MM>.json` (older months are pruned),
taps from `/admin` are ignored, and rate limiting keeps the counter honest. The public site also
opens WhatsApp with a polished, ready-to-send first message in the visitor's language that names
the page they were reading.
## Environment

Copy `.env.example` to `.env.local` and set `DATA_DIR` (persistent JSON + media storage),
`ADMIN_PASSCODE`, `SESSION_SECRET`, and optionally the Supabase Storage credentials.

Vercel auto-detects Next.js and uses `npm run build`. Set `APP_URL` in the Vercel
project only when using a custom production domain; otherwise enable Vercel system
environment variables so the project production URL is used automatically. Vercel
On Vercel, the bundled JSON content is copied to the function's writable temporary
directory at runtime so public pages can render. That filesystem is ephemeral and
per instance: CMS edits, enquiries, analytics and uploaded local media are not
durable or shared between function instances. Connect a persistent external data
store before relying on those features in production.
