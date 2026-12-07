# DEV PALACE — Improved Master Website, CMS & Premium UI/UX Design Plan (v2)

**Review date:** 29 November 2026  
**Revision:** v2 — Expanded visual identity, page design, event theme and UI quality specification  
**Project:** Vercel production URL (`APP_URL` override supported)
**Business:** DEV PALACE, Gorakhpur, Uttar Pradesh, India  
**Deployment target:** Vercel (Next.js)
**Application data:** JSON files outside the deployment directory  
**Media storage:** Supabase Storage only

---

## 1. Executive recommendation

The original plan has a strong feature set and the correct overall intent: a premium public website plus a real CMS, with data surviving application deployments. Keep the main architecture, but implement it in controlled phases and resolve the following decisions before coding:

1. **DEV PALACE is presented as a banquet/venue business.** Do not describe it as a full-service event-planning company or promise decoration, photography, catering, accommodation, parking, power backup or other facilities unless the owner verifies each service.
2. **The site collects event enquiries; it does not confirm venue reservations.** The first release must not imply live availability, confirmed bookings, payments, deposits or calendar capacity. Use “Enquire Now”, “Ask About Your Date” or “Check Availability” only if the action is clearly an enquiry and the owner confirms availability manually.
3. **JSON files remain the source of truth for application content.** Supabase is used for image/file objects only. Keep a repository abstraction so a database can be introduced later without rewriting the public pages and CMS.
4. **The JSON architecture is intentionally single-instance.** Run one Node.js application process against one persistent local data directory. Do not use clustered Node processes, multiple app replicas or a load-balanced pool sharing the same JSON files.
5. **Use a single design system.** Warm ivory, charcoal, deep berry/burgundy and antique gold form the permanent brand identity. Blush, Haldi and Mehndi colours are restrained event accents, not three extra global brand colours.
6. **Build and test on the actual Windows/IIS environment.** A successful local development run is not proof that standalone output, native image packages, service startup, file permissions, reverse proxy headers or backups work on the production server.

The site should be a premium **banquet venue website**, not a generic event-management template.

---

## 2. Review of the original specification

### Keep these requirements

- Next.js App Router, TypeScript strict mode and server-rendered public pages.
- No static export; run a Node.js server behind IIS.
- JSON content and enquiry records stored outside the deployed project.
- Atomic writes, locking, schema validation, backup and restore.
- Supabase Storage for uploaded photographs; service-role key stays server-side.
- Secure owner-only admin login; no public registration or default password.
- Draft/published content states, editable metadata, dynamic sitemap and redirects.
- Real business information only; no invented capacity, rates, opening hours, testimonials or ratings.
- Genuine images, accessible responsive design and end-to-end acceptance tests.

### Change or clarify these parts

| Original issue | Improvement |
|---|---|
| Two different design directions | Use one Dev Palace master palette. Event colours are secondary accents only. |
| “Wedding and celebration industry” sounds like an event planner | Position Dev Palace as a banquet/venue business. Describe only services actually supplied by the venue. |
| “Booking enquiry” may sound like confirmed booking | Use an enquiry CRM. Display a clear note that the venue confirms availability and booking separately. |
| A large `posts.json` and `images.json` can become shared-write bottlenecks | Store larger collections as individual record files with a small index, or use a single locked collection file only for genuinely small collections. |
| Revalidation is described generally | Define cache tags, page paths and immediate read-after-write behaviour for each content mutation. |
| Public media bucket and unpublished media are mixed | Public bucket only for approved public images; draft/private media goes to a private bucket or remains unpublished in a private location. |
| “Cross-process locking” and “one Node process” are not reconciled | Use one Node process, plus a tested OS-level lock for scripts, restores and any other external writer. |
| Backup is kept on the same server | Keep local fast recovery copies and a separate encrypted off-site copy. A server disk failure must not destroy every backup. |
| Many admin modules are requested at once | Build them in tested phases. Do not allow the coding agent to create fake modules or placeholder CRUD. |
| SEO features may imply rich-result guarantees | Structured data is factual markup, not a promise of rankings, stars or FAQ rich results. |
| Existing URLs are not inventoried | Crawl the current site before replacing it. Preserve valuable URLs and map removed/changed URLs to permanent redirects. |

---

## 3. Technology versions and compatibility policy

The following versions were checked against package/release information on **29 November 2026**. They are a baseline, not permission to blindly upgrade every dependency during coding.

| Package/runtime | Baseline | Rule |
|---|---:|---|
| Next.js | 16.4.6 stable | Confirm latest stable and Next.js/React peer compatibility when implementation starts. Do not use canary/RC in production. |
| React | 19.3.1 | `react` and `react-dom` must use matching compatible versions. |
| Tailwind CSS | 4.3.5 | Use the existing v4 setup; do not introduce old v3 configuration patterns. |
| Node.js | LTS line | Prefer Node 24 LTS as the conservative Windows baseline; consider Node 26 LTS only after testing all native modules and the Windows service wrapper. |
| TypeScript | Current stable compatible with Next | Strict mode enabled. |
| Zod | Current stable | Validate all data at server boundaries. |
| Supabase JS | Current stable compatible release | Keep client creation server-only for privileged operations. |
| Sharp | Current stable for selected Node/Windows build | Verify native binary and standalone tracing on the target Windows architecture. |
| Motion library | Only if needed | Use small CSS transitions where possible; avoid adding animation libraries without a real need. |
| Icon library | Lucide React | Keep icon stroke and sizing consistent. |

At implementation start, run and record:

```bash
node --version
npm view next version
npm view react version
npm view react-dom version
npm view tailwindcss version
npm view @supabase/supabase-js version
npm view sharp version
npm ls next react react-dom tailwindcss
```

Then choose a mutually compatible stable set, pin it in `package.json`, commit the lockfile, and use `npm ci` for reproducible builds. Do not use `latest`, floating ranges or canary tags in the production deployment manifest.

---

## 4. Final architecture

### 4.1 Runtime flow

```text
Visitor / Search Engine
        |
        v
IIS + HTTPS + URL Rewrite + ARR
        |
        v
One Node.js Next.js standalone process (127.0.0.1:3000)
        |
        +--> Public App Router pages (Server Components by default)
        |
        +--> Admin pages / Server Actions / Route Handlers
        |          |
        |          +--> Server-side authentication and authorization
        |          +--> Zod validation
        |          +--> Domain services
        |          +--> JSON repository layer
        |                     |
        |                     v
        |               D:/DevPalaceData (configurable)
        |
        +--> Server-only Supabase Storage client
                   |
                   v
             Supabase image/file objects
```

### 4.2 Non-negotiable boundaries

- All filesystem reads/writes run on the Node.js server only. Set Node.js runtime on routes that use the filesystem; do not import filesystem modules into Client Components or Edge routes.
- Client components never receive `DATA_DIR`, filesystem paths, session secrets, password hashes or the Supabase service-role key.
- A public API must never return a raw JSON file or internal path. Return only a validated public DTO containing fields intended for visitors.
- Never accept a filesystem path from a request. Resolve storage paths from fixed server-side directories and validated record IDs.
- Keep public and admin repositories/services separate. Public readers must filter to published and approved records by default.
- Keep data access behind interfaces such as `BlogRepository`, `GalleryRepository`, `PageRepository`, `EnquiryRepository` and `SettingsRepository`.
- Do not let page components directly read/write JSON files.

### 4.3 Persistent directory

Use a configurable directory such as:

```text
D:/DevPalaceData/
  settings/
    business.json
    contact.json
    navigation.json
    footer.json
    site-settings.json
  pages/
    home.json
    about.json
    banquet-spaces.json
    events.json
    facilities.json
    contact.json
  blogs/
    index.json
    records/{blog-id}.json
    categories.json
  gallery/
    index.json
    records/{image-id}.json
    categories.json
  content/
    venues.json
    events.json
    facilities.json
    faqs.json
    testimonials.json
  seo/
    metadata.json
    redirects.json
  enquiries/YYYY/MM/{enquiry-id}.json
  admin/
    sessions/
    audit/YYYY-MM-DD.json
  backups/
    automatic/
    manual/
  system/
    schema-version.json
    maintenance.json
```

The actual structure can be simplified if the developer demonstrates that it remains safe and maintainable. Keep production data outside `public`, `.next`, `.next/standalone`, Git, temporary build folders and release directories. `DATA_DIR` must be validated at startup and must resolve to an approved non-public path.

### 4.4 JSON repository safety contract

Implement tested server-only functions such as:

- `readJson(schema, filePath)`
- `writeJsonAtomic(schema, filePath, value)`
- `mutateJson(schema, filePath, updater)`
- `createRecord(schema, record)`
- `updateRecord(schema, id, patch, expectedRevision)`
- `deleteRecord(schema, id)`
- `validateJson(schema, value)`
- `createBackup()` / `restoreBackup()`

Required behaviour:

1. Validate every read and every write with the relevant Zod schema.
2. Include a schema version and a record revision/version.
3. Write to a unique temporary file in the same volume, flush where practical, then atomically replace/rename using a Windows-tested implementation.
4. Serialize mutations per resource with a lock. A process-local queue alone is not enough if backup scripts or another writer may touch the files.
5. Use a tested cross-process lock for restore/deploy/maintenance scripts; include PID, creation time, timeout and safe stale-lock recovery.
6. Use optimistic concurrency (`expectedRevision`) to prevent an old admin form from silently overwriting a newer edit.
7. Make ID creation collision-safe. Use cryptographically strong random IDs/UUIDs.
8. Keep a backup before destructive operations and before restore.
9. If JSON is malformed or schema validation fails, preserve the original file, stop the operation and raise an operational error. Never replace corrupt data with an empty object/array.
10. Log errors without logging customer messages, passwords, tokens or secrets.
11. Add a maintenance/restore lock so the app cannot accept writes while a restore is being applied.
12. Use bounded file sizes and pagination for large lists. Do not read a huge enquiry history into memory for every dashboard request.

**Important limitation:** this file store is for low-volume content management and event enquiries on one server. It is not an ACID database or a multi-server booking engine. Keep the repository interface migration-ready. If real-time venue inventory, concurrent confirmed reservations, online payments or multiple app instances become requirements, plan a database migration rather than extending JSON beyond its safe limits.

---

## 5. Dynamic content and Next.js caching

Do not assume that every JSON-backed page must be permanently dynamic or that every page can be statically generated at build time.

Create one central content-read/cache policy and choose the supported caching model for the installed Next.js 16 release:

- Public published content may be cached with tags such as `site-settings`, `page:home`, `pages`, `blogs`, `blog:{slug}`, `gallery`, `venues`, `events` and `faqs`.
- Draft/admin/preview/enquiry data must not enter a public cache.
- After a successful write, invalidate every affected tag and route. For an admin save that must immediately show the new value, use the immediate-expiry/read-your-own-writes mechanism supported by the selected Next.js context. For Route Handlers, use the route-handler-compatible invalidation API and verify the next request does not display stale content.
- Use precise tags rather than invalidating the entire site for every small edit.
- Blog publish/unpublish/slug change must invalidate blog index, old slug, new slug, category pages and sitemap.
- Gallery change must invalidate gallery, home featured gallery and all pages that consume the changed image record.
- Business/contact changes must invalidate header, footer, contact page, JSON-LD and any page displaying that business data.
- The sitemap must be generated from current published JSON records and must not require a redeployment to include a new published post.
- Test behaviour in a production build on the actual single-instance Node server.

Avoid mixing `force-dynamic`, `no-store`, `use cache`, `unstable_cache`, route revalidation and custom caches randomly. Document the selected approach in `docs/CACHING.md` and create a regression test for each CMS mutation.

---

## 6. Supabase Storage media architecture

### 6.1 Buckets and visibility

Recommended:

- `dev-palace-media` — public-read bucket for approved images that are intended to appear on the public website. Anyone who has an asset URL can retrieve a public-bucket object; public read is not private media protection.
- Optional `dev-palace-private` — private bucket for draft/unapproved photos, temporary uploads or media that must not be publicly retrievable. Use short-lived signed URLs for authorized admin previews.

If the owner chooses to keep only one public bucket, do not upload sensitive or private draft images into it. Public bucket visibility must be understood and documented.

### 6.2 Object paths

Use unique, immutable paths, for example:

```text
blog/featured/{blog-id}/{uuid}.webp
blog/content/{blog-id}/{uuid}.webp
gallery/wedding/{uuid}.webp
gallery/interior/{uuid}.webp
venue/{venue-id}/{uuid}.webp
```

Never overwrite a currently published image in place. Upload a new unique object, save and verify the new JSON reference, then clean up the old object only after confirming that no published page references it.

### 6.3 JSON image record

Store fields such as:

```json
{
  "id": "stable-id",
  "bucket": "dev-palace-media",
  "storagePath": "gallery/wedding/example.webp",
  "altText": "Owner-approved description of the venue photograph",
  "caption": "Optional owner-approved caption",
  "category": "wedding",
  "mimeType": "image/webp",
  "width": 1600,
  "height": 1067,
  "bytes": 245000,
  "published": true,
  "featured": false,
  "sortOrder": 10,
  "uploadedAt": "ISO-8601 timestamp",
  "updatedAt": "ISO-8601 timestamp"
}
```

Generate the public URL from the configured Supabase project/bucket plus `storagePath`; avoid storing a duplicated URL unless there is a clear reason. If a URL is stored for convenience, validate that it belongs to the configured Supabase project and bucket.

### 6.4 Upload security and reliability

- All upload/delete operations require a valid admin session and server-side authorization.
- Never expose the service-role key. It is privileged and can bypass Storage policies; every admin operation still needs an explicit session/permission check.
- Validate file signature, MIME, extension, dimensions and size server-side. Reject SVG unless an explicit sanitization strategy is implemented.
- Set allowed formats and maximum byte size as configuration.
- Strip unnecessary EXIF metadata; create optimized WebP/AVIF variants only when they improve delivery and the original retention policy is clear.
- For larger uploads, use Supabase's current resumable TUS upload flow; the current Supabase guidance recommends resumable uploads for files above 6 MB, unstable networks and progress reporting. Verify the current direct-storage-host requirements before implementation.
- Use unique filenames and cache-control metadata. Do not rely on overwriting a cached object.
- If upload succeeds but JSON save fails, delete the orphan object or record it for cleanup.
- If JSON save succeeds but object deletion fails, keep the record consistent, mark cleanup pending and retry safely. Never leave a broken public image reference silently.
- Before deletion, find every reference from published pages, blog bodies, featured sections and gallery records.
- Use a two-step replacement workflow: upload new image → save JSON reference → invalidate cache → verify public image → delete old object only if unused.
- Test upload, preview, publish, delete, replacement and failed-network recovery.

### 6.5 Image delivery

- Configure Next.js Image for the exact Supabase image host.
- Add accurate `sizes`, dimensions/aspect ratio, and meaningful alt text.
- Prioritize only the actual hero/LCP image; lazy-load below-the-fold imagery.
- Keep a placeholder/fallback that does not create a broken layout.
- Use original owner-supplied photographs for the real venue. Do not substitute AI-generated venue photos or unrelated stock imagery for actual Dev Palace photographs.
- Videos remain external YouTube/approved video URLs unless the owner explicitly requests video storage. Use click-to-play embeds and avoid autoplay.

---

## 7. Admin authentication and security

### 7.1 Authentication

- One owner/admin account initially; no public registration.
- Credentials supplied through protected Windows service environment configuration, not source files or committed `.env` files.
- Store only a secure password hash, preferably Argon2id through a Windows-compatible, maintained implementation. Verify native module support on the exact Node/Windows version.
- Do not use the public contact number or owner name as the password.
- Use an established, maintained session/authentication approach rather than inventing cryptography.
- Sessions must be server-validated, HttpOnly, Secure in production, SameSite=Lax or stricter where compatible, rotated after login and expired after configured idle and absolute durations.
- Provide logout, password rotation and session revocation after password changes.
- Protect every Server Action and Route Handler independently. A hidden route, client-side redirect or middleware-only check is not authorization.
- Do not expose whether the username or password alone was incorrect.

### 7.2 Request protection

Implement:

- Login rate limiting and abuse monitoring.
- CSRF/origin validation for state-changing requests, consistent with the chosen authentication mechanism.
- Strict input validation and length limits.
- Output encoding and sanitized rich text rendering.
- Content Security Policy and standard security headers where compatible with the media/embed requirements.
- HTTPS-only production cookies and HSTS at the public edge.
- Request body limits, upload limits and timeouts.
- No secrets, enquiry details or credentials in logs.
- Safe error responses with no stack traces, drive paths, bucket keys or environment values.
- Audit events for login failures and admin mutations.

Use a honeypot and server-side rate limits on the public enquiry form. Consider a privacy-conscious CAPTCHA such as Turnstile only if real spam appears; keep it configurable. Add a duplicate-submission/idempotency mechanism so visitors cannot accidentally create repeated enquiries by double-clicking.

### 7.3 Admin roles and permissions

Implement one owner role now, but model permission checks centrally so editor/manager roles can be introduced later. Do not create empty role-management UI that does nothing.

### 7.4 Audit trail

Record event type, actor, timestamp, record ID, result and a concise change summary. Do not store passwords, session tokens, service-role keys, full enquiry messages or other unnecessary personal data in the audit log. Use daily log files or another bounded strategy so one audit file cannot grow forever.

---

## 8. Enquiry CRM — not a reservation engine

### Public form

Fields:

- Name (required)
- Mobile number (required; validate according to the owner's verified contact/market rules)
- Email (optional until the business supplies an email workflow)
- Event type (only owner-approved event types)
- Preferred date (optional or required according to owner decision)
- Approximate guest count (optional until the business confirms a supported capacity range)
- Venue preference (only verified choices, such as AC or open-air if owner confirms)
- Catering preference (only ask/show if the venue confirms catering options)
- Message (length-limited)
- Consent/privacy acknowledgement

### Admin CRM

- New / Contacted / Follow-up / Converted / Closed statuses.
- Search and filter with pagination.
- Detail view and internal notes.
- CSV export only for an authorized admin, with formula-injection protection.
- Export audit entry.
- Configurable retention/deletion policy approved by the owner.
- No public access to enquiry records or backups.

### User-facing response

After form submission, say the enquiry was received, not that the date is booked. Give an honest success/failure result. Clearly state that the owner/team will confirm availability separately. Do not invent a response time.

### Phone and WhatsApp verification

The supplied number is written as `099-368-93530`, which contains 11 digits including the leading zero. Do not assume that this is a standard 10-digit Indian mobile number or convert it to a WhatsApp international number by guesswork. Ask the owner to confirm the correct callable number, country code and WhatsApp-enabled number before creating `tel:` or `wa.me` links. Keep display number, callable number and WhatsApp number as separate settings.

---

## 9. Business truth and content governance

Centralize all verified business facts in `settings/business.json` and `settings/contact.json`.

Known from the supplied plan:

- Brand: DEV PALACE
- City/region: Gorakhpur, Uttar Pradesh, India
- Owner named in the brief: Alok Singh
- Listed venue options: AC and Open Air (owner confirmation required)
- Occasions listed: weddings and birthday parties (confirm exact services)
- Non-vegetarian catering appears in a third-party listing (owner confirmation required)
- Established year shown in a third-party listing: 2005 (owner confirmation required)
- Landmark mentioned: Near Sanskriti Public School & Engineering College, Rampur Tiraha, Gorakhpur (verify exact address and PIN)

Do not publish the following until verified:

- Full street address and PIN code
- Telephone/WhatsApp format
- Email and social-media URLs
- Opening hours
- Guest capacity
- Hall/venue dimensions
- Price, packages, advance/deposit and cancellation terms
- Parking, rooms, power backup, decoration, sound, lighting and other amenities
- Catering menu and dietary options
- Customer ratings, review counts, awards or customer statistics
- Any event service that the venue does not actually provide

Missing optional details must be hidden gracefully. Do not render blank contact fields, fake social icons, placeholder prices or invented testimonials. Seed the site with clearly labelled owner-confirmed content only. Third-party directory information is a verification lead, not automatic proof that the fact may be published.

---

## 10. Public website page structure

Keep the proposed pages, but publish only pages with a genuine business purpose and enough unique, verified content:

```text
/
/about/
/banquet-spaces/
/events/
/wedding-venue-in-gorakhpur/
/birthday-party-venue-in-gorakhpur/
/gallery/
/facilities/
/catering/
/contact/
/book-now/                 # enquiry route only; not a guaranteed booking
/blog/
/blog/[slug]/
/privacy-policy/
/terms-and-conditions/
/thank-you/                # noindex; only if needed
/not-found/
```

The event index may include owner-approved event categories. Do not automatically publish separate landing pages for Haldi, Mehndi, engagement, anniversary, baby shower or corporate events merely because the design theme lists them. Publish a page only when Dev Palace actually serves that event and there is unique content, approved imagery and a useful enquiry path.

Homepage section order should be conversion-focused and venue-led:

1. Header and contact/enquiry action
2. Hero using an actual venue photograph
3. Short venue introduction
4. Verified venue spaces (AC/open-air only after confirmation)
5. Supported event types
6. Gallery preview
7. Verified facilities/services
8. About/venue story
9. Catering section only if confirmed
10. Genuine testimonials only with permission/source
11. Helpful FAQs
12. Enquiry CTA
13. Contact details and footer

Do not add fake pricing cards. The design checklist should say “venue/enquiry information cards” until real pricing/packages are supplied.

---

## 11. SEO and website migration

### Before changing the current site

1. Crawl the existing website and export all discovered URLs.
2. Save current title, meta description, H1, canonical, status code, indexability, internal links and image URLs.
3. Review Search Console performance/indexing data if owner access is available.
4. Identify high-value URLs and backlinks.
5. Create a URL mapping sheet: old URL → new URL → action.
6. Preserve the same URL whenever practical. For changed/removed URLs, create a single permanent redirect to the most relevant replacement. Avoid redirect chains and loops.
7. Do not launch until core existing URLs, metadata and redirects are tested.

### SEO implementation

- Unique title, description, canonical and social metadata for each indexable page.
- Correct heading structure and useful page-specific content.
- Server-rendered public pages and useful HTML visible without client JavaScript.
- XML sitemap generated from current published pages and blogs only.
- Robots route and correct noindex on admin, login, private previews and thank-you pages.
- Drafts must be inaccessible to anonymous visitors, not merely hidden from the sitemap.
- Internal links, breadcrumbs, image alt text, compressed images and descriptive URLs.
- Dynamic 301 redirect management with loop/chain prevention.
- LocalBusiness structured data generated from verified business settings only. Use the most appropriate supported schema type and never invent address, coordinates, hours, capacity, price range or rating.
- Validate JSON-LD and rendered pages using Google's tools and Search Console after launch.
- Do not expect structured data to guarantee rankings or rich results.
- Do not add aggregate review stars for Dev Palace's own business reviews. Google's review-snippet guidance makes self-serving local-business reviews ineligible for the star-review feature when the business controls the reviews about itself.
- FAQ content may be useful to visitors, but do not promise FAQ rich results; Google says those results are generally limited to well-known authoritative government and health websites.
- Do not keyword-stuff. Main target may be “Banquet Hall in Gorakhpur”, supported naturally by verified venue details and location information.
- Do not create empty/thin event pages just to target a keyword.

### Local SEO

- Keep name/address/phone consistent across website and the owner's verified Google Business Profile.
- Add map/directions only after the exact public address is confirmed.
- Use genuine venue photographs with meaningful filenames/alt text.
- Add a real contact page, business hours only if confirmed, and accurate service descriptions.
- Add Google Search Console verification and sitemap submission instructions; do not hard-code an unknown verification token.

---

## 12. Final visual design system — DEV PALACE Design Language v2

This section is the single source of truth for the public website's visual identity. Treat it as a product design system, not a loose list of colour suggestions. The aim is a high-end, memorable Indian banquet-venue experience that remains elegant across every event category, page, device and season.

### 12.1 Brand positioning and visual personality

**Brand:** DEV PALACE  
**Descriptor:** Premium Banquet & Celebration Venue · Gorakhpur  
**Visual positioning:** Contemporary Indian hospitality with understated royal warmth.

The website should communicate four qualities at the same time:

1. **Trust:** clear information, real venue photographs, accessible navigation and honest claims.
2. **Elegance:** editorial typography, calm spacing, restrained gold detailing and sophisticated composition.
3. **Celebration:** event-specific accents that reflect wedding, Haldi, Mehndi, birthday and other approved occasions.
4. **Action:** clear enquiry journeys that make it easy to ask about the venue and a preferred date without implying an instant confirmed booking.

The visual impression should be closer to a premium hotel/venue editorial website than a generic event-planner theme, wedding invitation template, marketplace or dashboard template.

Avoid both extremes: do not make the website plain and corporate, but do not make every section pink, gold, ornate, glossy or gradient-filled. The venue photography must remain the main visual asset.

### 12.2 Master colour architecture

Use a hierarchy, not a flat palette where every colour competes equally:

- **Permanent brand colours:** warm ivory, white, deep charcoal, royal berry/burgundy and antique gold.
- **Soft atmosphere colours:** blush, champagne cream and muted sage.
- **Event accents:** Haldi marigold and Mehndi green, plus restrained berry/blush variations for romantic occasions.
- **Functional colours:** success, warning, error, information and focus colours. These must remain distinguishable from event themes.

A page should normally use one permanent brand CTA colour and at most one event accent family at a time. Do not use pink, yellow and green together in every card or every section.

### 12.3 Final colour tokens

Create one global token source in `src/app/globals.css` (or the existing global stylesheet). Keep token names consistent and do not redefine the same colours in component CSS files.

```css
:root {
  /* Core canvas and surfaces */
  --dp-white: #FFFFFF;
  --dp-ivory: #FAF8F5;
  --dp-cream: #FFFDF9;
  --dp-surface-soft: #F4F0EB;
  --dp-border: #E8E0DA;
  --dp-border-strong: #D9CEC6;

  /* Permanent brand identity */
  --dp-berry: #A61E50;
  --dp-berry-dark: #7A173D;
  --dp-berry-deep: #5F102E;
  --dp-blush: #FCE4EC;
  --dp-rose: #E88EAD; /* decorative only on light surfaces */
  --dp-crimson: #B42332;

  /* Luxury detailing */
  --dp-gold: #C49A45;       /* decorative line/icon, not small text on white */
  --dp-gold-text: #805A12;  /* readable gold-brown text/icon */
  --dp-champagne: #E8C98C;
  --dp-champagne-soft: #F7EEDC;

  /* Event accents */
  --dp-haldi: #F4B52B;
  --dp-haldi-soft: #FFF4D6;
  --dp-haldi-dark: #72510B;
  --dp-mehndi: #286747;
  --dp-mehndi-dark: #20583D;
  --dp-mehndi-soft: #E8F2E9;
  --dp-sage: #B7D7B9;
  --dp-dusty-rose: #9A536B;
  --dp-muted-teal: #50756D;

  /* Text */
  --dp-text: #252326;
  --dp-text-secondary: #514A4D;
  --dp-text-muted: #716A6D;
  --dp-text-subtle: #827A7D;
  --dp-text-on-dark: #FFFFFF;

  /* Functional colours; never use event colour to indicate system status */
  --dp-success: #20583D;
  --dp-success-soft: #E8F2E9;
  --dp-warning: #72510B;
  --dp-warning-soft: #FFF4D6;
  --dp-error: #B42332;
  --dp-error-soft: #FCEBEC;
  --dp-info: #315A78;
  --dp-info-soft: #EAF2F8;
  --dp-focus: #861B45;

  /* Gradients — use only for selected campaign/editorial moments */
  --dp-gradient-cta: linear-gradient(115deg, #7A173D 0%, #941742 100%);
  --dp-gradient-wedding: linear-gradient(130deg, #FFF8FA 0%, #FCE4EC 52%, #F2D5DE 100%);
  --dp-gradient-haldi: linear-gradient(130deg, #FFF9E9 0%, #FFF4D6 60%, #F7E4B7 100%);
  --dp-gradient-mehndi: linear-gradient(130deg, #F7FBF7 0%, #E8F2E9 60%, #D6E7D9 100%);
  --dp-gradient-celebration: linear-gradient(130deg, #FFFDF9 0%, #FCEEF2 48%, #F7EEDC 100%);

  /* Shadows: soft, realistic and consistent */
  --dp-shadow-xs: 0 1px 3px rgba(37, 35, 38, 0.05);
  --dp-shadow-sm: 0 4px 16px rgba(37, 35, 38, 0.06);
  --dp-shadow-md: 0 10px 30px rgba(37, 35, 38, 0.08);
  --dp-shadow-lg: 0 18px 48px rgba(37, 35, 38, 0.12);

  /* Shape */
  --dp-radius-xs: 6px;
  --dp-radius-sm: 9px;
  --dp-radius-md: 13px;
  --dp-radius-lg: 18px;
  --dp-radius-xl: 24px;
  --dp-radius-pill: 999px;

  /* Layout */
  --dp-container: 1240px;
  --dp-container-wide: 1360px;
  --dp-gutter: clamp(20px, 4vw, 56px);
  --dp-section-space: clamp(64px, 8vw, 112px);
  --dp-section-space-compact: clamp(44px, 6vw, 76px);

  /* Motion */
  --dp-ease: cubic-bezier(0.22, 1, 0.36, 1);
  --dp-duration-fast: 160ms;
  --dp-duration-normal: 220ms;
  --dp-duration-slow: 360ms;
}
```

Use these exact roles:

| Role | Token | Use |
|---|---|---|
| Main page canvas | `--dp-ivory` | Default site background |
| Card / navigation | `--dp-white` / `--dp-cream` | Readable surfaces |
| Main heading/body | `--dp-text` | All primary copy |
| Secondary copy | `--dp-text-muted` | Descriptions and metadata |
| Primary CTA/link | `--dp-berry-dark` or `--dp-berry` | High-priority actions |
| Active nav | `--dp-berry` | Active underline/text |
| Luxury detail | `--dp-gold` | Decorative divider, tiny icon, outline |
| Warm romantic section | `--dp-blush` | Selective section tint |
| Haldi event | `--dp-haldi-soft` + `--dp-haldi-dark` | Event-specific surfaces and readable text |
| Mehndi event | `--dp-mehndi-soft` + `--dp-mehndi-dark` | Event-specific surfaces and readable text |
| Form/error/success | Functional tokens | Status and validation only |

Do not use pale Rose, Haldi, Champagne or Gold as small body text on white/ivory. Do not use white text over the pale part of a gradient. Primary buttons should use a stable dark berry background, not a gradient whose contrast changes unpredictably.

### 12.4 Event-wise colour system — distinct, but still one brand

Event themes must be selected through a controlled theme key such as `wedding`, `engagement`, `haldi`, `mehndi`, `birthday`, `anniversary`, `reception`, `baby-shower` or `corporate`. The CMS may choose only from approved theme keys. Do not allow arbitrary CSS, HTML or hex values from JSON/admin input.

| Event | Main accent | Soft surface | Readable accent text | Gold/detail | Visual mood |
|---|---|---|---|---|---|
| Wedding / Marriage | Berry `#A61E50` | Blush `#FCE4EC` | Deep berry `#7A173D` | Antique gold | Regal, romantic, editorial |
| Engagement / Sagayi | Dusty rose `#9A536B` | Soft blush | Deep berry | Champagne | Intimate, delicate, elegant |
| Haldi | Marigold `#F4B52B` | `#FFF4D6` | `#72510B` | Warm ivory | Sunny, warm, joyful |
| Mehndi | Green `#286747` | `#E8F2E9` | `#20583D` | Antique gold | Botanical, traditional, fresh |
| Birthday | Berry + muted marigold | Ivory or cream | Deep berry / dark marigold | Small gold details | Cheerful, refined, not childish |
| Anniversary | Berry / dusty rose | Champagne / blush | Deep berry | Champagne gold | Romantic, understated |
| Reception | Deep berry | Ivory / charcoal | Deep berry / white on dark | Gold | Evening, formal, premium |
| Baby shower | Muted rose or muted teal | Soft blush / pale sage | Dark berry / charcoal | Champagne | Gentle, warm, family-friendly |
| Corporate event | Charcoal + berry | White / ivory | Charcoal / deep berry | Minimal gold | Formal, clean, trustworthy |

Rules:

- Keep the header, footer, core buttons, typography, spacing and common UI components consistent on every event page.
- Event colour should appear in a small set of meaningful places: eyebrow label, icon, category chip, one section background, image caption details or a secondary action. Do not recolour the whole page.
- The primary site-wide enquiry button remains Dev Palace berry, even on Haldi and Mehndi pages. Event colour must not weaken brand recognition.
- A page can use a single theme key. A section can use an event theme only where that section actually refers to the event.
- Events that the venue does not actually host must not appear publicly. Design support does not mean business-service confirmation.
- Theme names and accent colours are not substitutes for accessible labels or text.

### 12.5 Typography system

Use at most two primary font families:

- **Display/headings:** Cormorant Garamond (or a visually similar refined serif) for editorial titles and selected large headings.
- **Body/UI:** Manrope (or a similarly clear modern sans-serif) for body content, navigation, forms and buttons.

Do not combine multiple decorative serif fonts. Never use a thin serif for long paragraphs, form labels or small navigation items. Use font weights that remain crisp on Windows and mobile screens. Self-host or use the framework's supported font optimisation; do not depend on render-time third-party font loading.

Recommended fluid type scale:

| Element | Responsive CSS size | Line height | Notes |
|---|---|---|---|
| Homepage hero H1 | `clamp(2.6rem, 5.5vw, 5rem)` | 0.98–1.08 | 2–3 lines maximum at desktop |
| Page hero H1 | `clamp(2.35rem, 4.5vw, 4.25rem)` | 1.02–1.12 | Keep useful width |
| Section H2 | `clamp(2rem, 3.2vw, 3.1rem)` | 1.08–1.18 | Consistent hierarchy |
| Card H3 | `clamp(1.15rem, 1.8vw, 1.5rem)` | 1.2–1.3 | Sans or restrained serif |
| Lead paragraph | `clamp(1.05rem, 1.4vw, 1.2rem)` | 1.6–1.75 | Comfortable width |
| Body | `1rem` | 1.65–1.8 | Avoid dense text blocks |
| Metadata/labels | `0.78rem–0.9rem` | 1.4 | Never use low contrast |
| Button | `0.9rem–1rem` | 1.0 | Medium/semibold |

Use readable text measure: long descriptions should generally stay around 55–75 characters per line on desktop. Avoid all-caps paragraphs. Eyebrows can use uppercase with letter spacing, but should remain small and readable.

### 12.6 Layout, spacing and shape rules

- Use a consistent centered container: max width 1240px for standard content and up to 1360px for wide photography sections.
- Use responsive side gutters: `clamp(20px, 4vw, 56px)`.
- Use a consistent section rhythm: approximately 64–112px on desktop, reduced responsively for mobile.
- Alternate section compositions: image-left/text-right, text-left/image-right, full-width photography, split panels, editorial quote/intro and controlled card grids. Do not repeat the same 3-card grid in every section.
- Use a 12-column desktop grid where it helps; use 2 columns on tablet and 1 column on narrow phones unless a specific layout benefits from 2-up cards.
- Main content cards should use 13–18px corners. Reserve 24px radius for large hero panels or special feature panels. Avoid pill-shaped everything.
- Use one-pixel warm borders and subtle shadows. Avoid thick gold borders, neon glow, heavy blur, glossy gradients and excessive glassmorphism.
- Use whitespace as a design feature. Do not fill every empty area with badges, icons, ornaments or decorative blobs.

### 12.7 Photography and media art direction

Real venue photography is the most important design ingredient. The website must feel like Dev Palace, not a stock-template demo.

Required photography direction:

- Prioritize actual photographs of Dev Palace: front/exterior, entrance, interiors, stage/decor, seating layout, open-air space (if verified), event setup and food/catering (only if offered and supplied).
- Do not fabricate venue images or use AI-generated architecture as if it were the real venue.
- If real photos have not yet been supplied, use neutral labelled placeholders during development and mark them `non-production`. Do not silently publish stock photos as actual Dev Palace facilities.
- Use photography with natural colour, realistic lighting, accurate white balance and restrained editing. Avoid over-saturated pink/orange filters.
- Store an explicit `focalPointX`/`focalPointY` or equivalent crop position in media metadata if the CMS needs to support different responsive crops.
- Use `object-fit: cover` only when the subject remains visible. Use `contain` for logos and graphics.
- Never bake titles, promotional claims, fake ratings or phone numbers into image files.
- Every meaningful image needs owner-approved alt text; decorative images get empty alt text.
- Use descriptive captions only when the caption adds factual value.

Recommended image ratios:

| Placement | Ratio | Guidance |
|---|---|---|
| Homepage hero | 16:9 desktop; portrait crop on mobile | Real venue image, controlled overlay only if necessary |
| Page hero | 16:7 to 16:9 | Strong establishing photograph |
| Venue feature | 4:3 | Show room/space honestly |
| Event cards | 4:5 or 3:4 | Portrait editorial crop |
| Gallery grid | Mixed 4:5, 1:1 and 3:2 | Intentional masonry, not random tile heights |
| Blog cover | 16:9 | Consistent card and detail image treatment |
| Logo | Original aspect ratio | No forced crop |

Use responsive `sizes`, correct intrinsic dimensions, modern image formats and lazy loading below the fold. Prioritize only the actual LCP hero image. Avoid loading every gallery image at initial page render.

### 12.8 Global website shell and navigation

**Desktop header:**

- Logo/wordmark at left; do not distort logo dimensions.
- Main navigation in the center/right with clear spacing.
- One prominent “Enquire Now” or owner-approved enquiry CTA at the far right.
- White/ivory background, slim warm border, dark charcoal text and berry active indicator.
- Sticky behaviour only if it does not cover page anchors or consume too much mobile height.
- Dropdowns must be keyboard accessible, not hover-only.

**Mobile header:**

- Compact brand mark, menu trigger and no crowded multi-row navigation.
- Drawer/panel should use the same palette and clear focus management.
- The menu must close after route selection and on Escape.
- If a fixed bottom enquiry/call action is used, it must not hide the form submit button, cookie notices or page content. Render contact actions only when the owner has verified those numbers.

Do not add an unnecessary top utility bar solely to fill space. If a phone/email strip is used, show it only when verified and keep it visually secondary.

### 12.9 Homepage — exact visual composition

The homepage is the primary conversion and brand page. Use a visual story rather than a long wall of identical cards.

1. **Header:** clean, compact, premium and clear.
2. **Hero:** split composition or full-bleed real venue photography. Include one small location/brand eyebrow, a clear H1, concise description, primary enquiry CTA and secondary “Explore Venue” CTA. Avoid unsupported capacity/rating claims and avoid a busy text overlay.
3. **Venue introduction:** editorial image/text block describing only verified facts about Dev Palace.
4. **Spaces:** AC/Open Air venue cards only after owner verification. Use large 4:3 images with short descriptions and links to genuine detail pages.
5. **Occasions:** event-specific visual tiles using the controlled theme system. Show only event types confirmed by the owner.
6. **Photo story/gallery preview:** varied editorial image grid; use actual venue photographs.
7. **Facilities/services:** clean icon-and-text rows or feature list. Do not show unverified amenities or generic icon grids.
8. **Venue story/about:** a warm, editorial section with real facts and photography.
9. **Catering:** include only after owner confirms the service and details.
10. **Testimonials:** only genuine, permissioned and attributable testimonials. If none, omit the section rather than seed fake quotes.
11. **FAQs:** clear accordion with helpful factual answers.
12. **Enquiry CTA:** one visually strong Berry panel or image-backed section, with clear “Send an Enquiry” wording.
13. **Footer:** address/contact/social details only when verified; include policy links and clear navigation.

Alternate backgrounds intentionally: ivory → white → light event tint → ivory/white. Avoid placing multiple tinted sections consecutively without a layout reason.

### 12.10 Page-template design rules

All routes must share the same visual foundation, but each route should have its own composition and content hierarchy.

| Page | Design treatment | Core components |
|---|---|---|
| About | Editorial venue-story layout | Page intro, real venue photography, verified story, optional timeline only if facts exist |
| Banquet Spaces | Venue discovery | Spacious image-led space cards, verified features, enquiry CTA |
| Venue detail | Large image + factual detail | Image gallery, description, verified capacities/features if supplied, enquiry panel |
| Events index | Curated category discovery | Event tiles with approved theme accents and clear detail links |
| Wedding venue | Romantic editorial theme | Berry/blush/gold accents, venue photos, wedding enquiry CTA; no unsupported package claims |
| Birthday venue | Warm celebratory theme | Berry + restrained marigold, varied image grid, enquiry CTA |
| Other event details | Selected event theme | Shared page template and unique factual content; no auto-generated thin pages |
| Gallery | Photography-first | Category filter, accessible lightbox, image details where useful, pagination/load more |
| Facilities | Trust-first factual list | Only verified facilities; no decorative icon-only claims |
| Catering | Food/editorial layout | Publish only if catering is confirmed; actual menu/photos only |
| Contact | Simple and confidence-building | Verified contact information, map only after address verification, accessible enquiry route |
| Book Now | Enquiry-focused conversion | Explain that submission is an enquiry, not a confirmed booking; short, clear form |
| Blog listing | Editorial magazine layout | Featured article, category filter, readable cards, pagination |
| Blog detail | Reading experience | Narrow text measure, TOC where useful, author/date, images, related posts, breadcrumb |
| Privacy/Terms | Quiet text-first layout | Readable line width, clear headings, no oversized hero or decorative cards |
| 404 | Branded recovery page | Friendly message, home link, explore spaces and enquiry action |

Do not create the same hero, same card grid and same background colour on every page. Use a shared design system with different layouts appropriate to the purpose of each page.

### 12.11 Event-theme examples and rules in the UI

- **Wedding:** use berry for buttons/labels, blush as a quiet section tint and antique gold as a thin rule or small detail. Use real wedding-stage/venue photographs.
- **Engagement:** soft blush, dusty rose and champagne; use delicate spacing and restrained decorative dividers.
- **Haldi:** ivory/cream base, soft yellow panels and deep marigold text. Yellow should not become the full-page background. Use bright yellow only in small decorative marks or imagery.
- **Mehndi:** white/ivory base, sage panels and deep green accents. Avoid making the entire site green.
- **Birthday:** joyful but mature. Use berry as the anchor, a little marigold and image-led cards; avoid childish rainbow palettes unless the venue's brand direction is explicitly changed.
- **Anniversary/reception:** use deeper berry, charcoal and champagne with photography carrying most of the atmosphere.
- **Baby shower:** use gentle blush or muted teal/sage, not stereotyped bright pink/blue blocks.
- **Corporate:** use charcoal, white, ivory and berry; reduce ornamental gold and festive decoration.

The brand CTA remains the same across these templates. Event theme controls only local accents and should be driven by the event category data.

### 12.12 Components and states

Build reusable components and document their supported variants:

- `SiteHeader`, `MobileNavigation`, `SiteFooter`
- `PageHero`, `SectionHeading`, `Breadcrumbs`
- `PrimaryButton`, `SecondaryButton`, `TextLink`
- `VenueCard`, `EventCard`, `GalleryTile`, `BlogCard`
- `FeatureList`, `TestimonialQuote`, `FaqAccordion`
- `EnquiryForm`, `FormField`, `SelectField`, `DateField`
- `StatusBadge`, `EmptyState`, `ErrorState`, `LoadingSkeleton`

Every interactive component must define default, hover, focus-visible, active, disabled, loading and error states where relevant. Use text labels and icons together where meaning is important. Do not rely on colour alone to distinguish event category, enquiry status or form validity.

**Buttons:**

- Primary: solid `--dp-berry-dark`, white text, medium weight, 48–54px height on desktop and at least 48px on mobile.
- Secondary: white/transparent background, berry border and berry text.
- Text action: underline or clear accent; not tiny pale pink text.
- Hover: slight darkening/elevation, no big scale effect.
- Focus: visible 2–3px focus ring with offset.
- Disabled/loading: visibly disabled and non-repeatable during submission.

**Cards:**

- Use white/cream surfaces, 1px soft border and restrained shadow.
- Use a consistent 13–18px radius.
- Use clear image/title/description/action hierarchy.
- Do not make every card float or glow.
- Make click targets explicit; card content must remain keyboard accessible.

**Forms:**

- Visible persistent label, not placeholder-only labels.
- Clear required/optional marker and inline help.
- Focus ring in berry with sufficient contrast.
- Error text includes a message, not just a red border.
- Loading and success/failure states must be announced accessibly.
- Use correct input types, autocomplete and input constraints.
- Date fields must be usable on mobile and server-validated.

### 12.13 Interaction and motion language

Use motion to support hierarchy and feedback, not to decorate every element.

- Small hover transitions: 160–220ms.
- Section reveal: optional, subtle, 250–360ms; avoid content hidden until script runs.
- Card hover: translate up no more than 2–4px or a subtle image crop transition.
- Button hover: colour/shadow transition; do not use dramatic bounce.
- Lightbox: short fade/scale with keyboard and focus support.
- Avoid parallax on mobile, autoplay carousels, large scroll-jacking and continuous floating decorations.
- `prefers-reduced-motion: reduce` must remove non-essential movement and smooth scrolling.
- All important information must be visible without animation.

### 12.14 Admin CMS design language

The admin is a productivity tool, not a marketing landing page. It should be visually related to Dev Palace but more restrained and information-dense.

- Primary canvas: light neutral/white; sidebar: white or very light warm grey.
- Text: charcoal; active navigation and primary action: deep berry.
- Use gold only for small brand details, not table borders or every icon.
- Use standard functional status colours for New, Contacted, Follow-up, Converted and Closed. Always include readable text labels.
- Dashboard cards should show real JSON-derived counts only; no fake charts or visitor statistics.
- Tables need responsive behaviour, pagination, clear empty/error/loading states and accessible filters.
- Forms should group fields by topic and explain what is public versus internal-only.
- Rich-text editor must visibly distinguish heading levels, links, image captions and preview mode.
- Provide a public-page preview so the owner can see the selected event theme and page layout before publishing.
- Destructive operations require confirmation and clear recovery/undo guidance where practical.
- Mobile admin must support enquiry review and essential editing; complex table layouts may become stacked record rows rather than tiny squeezed columns.

### 12.15 Responsive behaviour and breakpoints

Use the installed framework's breakpoints unless the audit identifies a reason to change them. Test at minimum:

- 360px — small Android viewport
- 390px — common phone viewport
- 768px — tablet portrait
- 1024px — tablet landscape/small laptop
- 1280px — standard desktop
- 1440px — wide desktop

Rules:

- No horizontal overflow at any target width.
- Main heading should not collide with images or buttons.
- Buttons stack naturally on narrow devices and remain easy to tap.
- Avoid two-column forms on narrow mobile screens.
- Event tiles should maintain image focal point and usable text.
- Desktop hover effects must have touch equivalents.
- Sticky elements must not cover page content or keyboard focus.
- Gallery layout must reflow without creating tiny image tiles.
- Footer columns stack in a sensible order.
- Admin sidebar becomes a drawer/collapsible navigation on smaller widths.

### 12.16 Accessibility and contrast acceptance

- Meet WCAG 2.2 AA for normal text and controls where applicable.
- Normal text contrast: at least 4.5:1; large text: at least 3:1.
- Keyboard navigation and visible focus on all interactive elements.
- Proper landmark structure, heading order, button names and form labels.
- Meaningful alt text; decorative images use empty alt text.
- Do not communicate meaning through colour alone.
- Ensure modal/dialog focus is trapped and restored correctly.
- Lightbox supports Escape, previous/next controls and screen-reader labels.
- Respect reduced motion and zoom/reflow.
- Test contrast for actual rendered overlays, gradients and image-backed text, not just token swatches.

### 12.17 Design tokens and theme implementation structure

Recommended files (adapt to the existing repository rather than creating duplicates):

```text
src/
  app/
    globals.css
  components/
    public/
      SiteHeader.tsx
      SiteFooter.tsx
      PageHero.tsx
      SectionHeading.tsx
      PrimaryButton.tsx
      SecondaryButton.tsx
      VenueCard.tsx
      EventCard.tsx
      GalleryTile.tsx
      EnquiryForm.tsx
    admin/
      AdminShell.tsx
      AdminSidebar.tsx
      AdminTopbar.tsx
      AdminTable.tsx
      AdminFormField.tsx
  config/
    design-tokens.ts
    event-themes.ts
```

If Tailwind CSS v4 is installed, expose semantic colour aliases using the version-supported CSS-first configuration. Do not paste Tailwind v3 config patterns into a v4 project. CSS variables remain the source of truth; Tailwind aliases should reference those variables rather than duplicate hex values.

Use `data-event-theme="wedding"` or a typed theme class on event-page wrappers. The allowed values must be a TypeScript union/Zod enum and validated server-side. Never render admin-supplied arbitrary class names, inline style strings or CSS values.

### 12.18 Visual QA — mandatory before declaring design complete

Do not judge the design from a single desktop screenshot. Review actual rendered pages at each target viewport and test both real content and long-content edge cases.

Required review set:

1. Homepage desktop and mobile.
2. About page desktop and mobile.
3. Banquet spaces listing and one venue detail page.
4. One Wedding theme page.
5. One Haldi theme page.
6. One Mehndi theme page.
7. Gallery listing and open lightbox.
8. Contact/enquiry form with empty, invalid, submitting, success and server-error states.
9. Blog listing and a long blog article.
10. Admin dashboard, enquiry list, blog editor and mobile admin navigation.

For each screenshot check:

- Is the first screen visually distinctive and recognisably Dev Palace?
- Is the primary action immediately clear?
- Is the real photograph the hero, not the decorative colour?
- Do colour accents support the event instead of overpowering it?
- Is there a coherent heading/body hierarchy?
- Do section compositions vary appropriately?
- Is there enough breathing room without wasting excessive space?
- Is text readable over every background/image?
- Are mobile controls comfortably tappable?
- Are there any overflow, clipping, layout shifts or overlapping sticky items?

Run automated accessibility checks where available, but also perform keyboard and manual visual checks. Record screenshots and findings in `docs/DESIGN-QA.md`. Fix all critical/high-severity layout, contrast and interaction issues before the phase passes.

### 12.19 Design quality rules — things the coding agent must never do

- Do not apply the same pink gradient to every button, card, hero and footer.
- Do not use Haldi yellow or pale gold for body text on a white background.
- Do not use a different navbar, font family or button system for every event page.
- Do not use emoji as the main icon system; use a consistent icon set where an icon improves comprehension.
- Do not insert fake venue photographs, fake customer images, fake ratings, fake statistics or fake packages.
- Do not create a section just to fill vertical space.
- Do not turn every content block into a rounded card.
- Do not use low-contrast thin serif fonts for long paragraphs.
- Do not hide essential details behind hover interactions.
- Do not make the user scroll through multiple promotional banners before reaching venue information or enquiry actions.
- Do not sacrifice Core Web Vitals for animation, oversized video backgrounds or unoptimized galleries.
- Do not let the admin editor publish unsupported event services or arbitrary theme colours.

### 12.20 Final visual success criteria

The finished site should feel premium, warm, authentic, modern and unmistakably Dev Palace. Its colours should remain elegant for years because the core identity is stable and the event accents are modular. A Wedding page should feel romantic, a Haldi page warm and joyful, a Mehndi page botanical, a Birthday page celebratory and a Corporate page refined — while every page still belongs to the same Dev Palace brand.

The design is complete only when the shared tokens, page templates, event themes, responsive layouts, component states, real photography rules, accessibility checks and visual QA are all implemented and documented.

---

## 13. Admin CMS modules and delivery priority

### Launch-critical modules

1. Authentication and owner dashboard.
2. Business/contact settings.
3. Page/homepage content editor.
4. Gallery/media manager.
5. Venue and approved event content.
6. Booking enquiry CRM.
7. Blog CMS if the owner intends to publish from launch.
8. SEO metadata, redirects, sitemap and robots.
9. Backup/restore and audit log.

### Secondary modules

- Facilities CMS after the owner verifies a facility list.
- FAQs and testimonials with verified content only.
- Advanced blog scheduling, revision history and multi-author workflow.
- Multiple admin roles.
- Video manager after video sources are supplied.

Build all requested modules eventually, but do not create an empty screen and mark the module “complete”. Every visible control must map to a real tested action. If a module is deferred, hide it from navigation or label it clearly as not yet enabled.

---

## 14. Step-by-step implementation roadmap

The coding agent must work phase by phase. Do not send one instruction to create every page, every admin module and the complete deployment in a single unreviewed pass.

### Phase 0 — Discovery and existing-site audit

**Tasks**

- Inspect the repository, framework, package manager, current routes, components, CSS, assets and current build scripts.
- Crawl the configured production URL (`APP_URL` or Vercel's production URL); inventory current URLs, canonical tags, titles, H1s, status codes, sitemap, robots, internal links and images.
- Review current hosting/server constraints and confirm Windows Server, IIS, Node support, file-system path, SSL and process management.
- Create a business-facts register with `verified`, `owner confirmation required` or `not supplied` state.
- Produce a route migration map and a risk list.

**Deliverables**

- `docs/DISCOVERY-AUDIT.md`
- `docs/URL-MIGRATION-MAP.csv`
- `docs/BUSINESS-FACTS.md`
- Existing app/build report.

**Gate:** No redesign or deletion of old URLs until the audit and preservation plan are reviewed.

### Phase 1 — Project foundation

**Tasks**

- Configure strict TypeScript and stable dependencies.
- Set `output: "standalone"` and Node-compatible runtime approach.
- Configure environment validation and server/client module boundaries.
- Create public/admin route groups and shared layouts.
- Add lint, typecheck, unit test and production build scripts.
- Add a health endpoint with no secrets or private server details.

**Gate:** Clean install, lint, typecheck and production build pass.

### Phase 2 — JSON data layer

**Tasks**

- Create `DATA_DIR` initialization and permissions documentation.
- Implement schema registry, versioning, repository interfaces, atomic writes, locks, optimistic concurrency and safe errors.
- Seed only verified business facts and clearly marked unpublished starter content.
- Implement data migrations between schema versions.
- Add automated tests for corrupt JSON, lock timeout, concurrent update, revision conflict, restart persistence and failed write recovery.

**Gate:** JSON data survives app restart and a replacement deployment; invalid writes do not destroy existing data.

### Phase 3 — Authentication and security baseline

**Tasks**

- Implement owner-only login, secure password hash setup script, server-side sessions and logout.
- Add session expiry/rotation, login rate limit, CSRF/origin checks, security headers and audit events.
- Protect every admin page/action/API on the server.
- Test unauthenticated, expired, forged and cross-origin state-changing requests.

**Gate:** No admin operation succeeds without valid server-side authorization.

### Phase 4 — Public design system and UI shell

**Tasks — do these in order**

1. Read the full Section 12 design language before writing components.
2. Inspect the logo, real venue photographs and current site content. Create a visual inventory of good assets, missing assets and assets that must not be published.
3. Prepare a small design direction sheet in `docs/DESIGN-DIRECTION.md`: brand principles, final palette, type pair, spacing scale, photo style, button styles and event theme map.
4. Implement all CSS variables in one global source and connect semantic aliases to the installed Tailwind CSS v4 setup. Do not create duplicate colour definitions.
5. Implement a minimal component foundation: header, mobile navigation, footer, buttons, headings, content container, cards, form controls, status states and breadcrumb.
6. Build and visually review representative pages before scaling: homepage, About, one venue detail, one Wedding-theme event page, one Haldi-theme page, Gallery and Contact/Enquiry.
7. Create a documented page composition for each route. Reuse the design system, but do not repeat the same hero and card grid on every page.
8. Apply event accents through validated theme keys only. The permanent Dev Palace CTA and core typography remain consistent.
9. Implement realistic loading, empty, validation, error, success, focus and disabled states.
10. Test photography crop, font loading, responsive navigation, mobile enquiry actions and contrast with actual content.
11. Capture screenshots at all required widths and write findings in `docs/DESIGN-QA.md`.

**Gate:** Do not begin building every public page until the representative pages have passed owner-facing visual review, WCAG contrast checks and mobile layout checks. Do not mark a design complete based on a component library preview alone.

### Phase 5 — Public pages and content rendering

**Tasks**

- Build the approved public routes from validated JSON models.
- Use Server Components by default; Client Components only for real interactions.
- Ensure public repositories return only approved/published records.
- Build gallery/lightbox, venue/event templates and useful enquiry CTAs.
- Add privacy, terms and custom 404 pages.

**Gate:** Every public route renders server-side and contains no fabricated content.

### Phase 6 — Supabase media manager

**Tasks**

- Configure buckets, access policy and server-only privileged client.
- Implement single/multiple upload, previews, metadata, alt text, categories, ordering, publish/hide, replacement and safe delete.
- Add image optimization, TUS resumable uploads for large files and orphan cleanup.
- Store references in JSON and verify public display.

**Gate:** Upload, publish, replacement and deletion tests pass; service-role key cannot be found in browser assets or network responses.

### Phase 7 — Admin CMS modules

**Suggested order**

1. Dashboard and settings.
2. Homepage/page editor with preview and publish workflow.
3. Gallery/media.
4. Venues and approved events.
5. Blogs and categories.
6. Facilities, FAQs and testimonials.
7. SEO manager and redirects.
8. Backup/restore and audit log UI.

**Rules**

- Reusable form schemas and field-level validation.
- Confirm destructive changes.
- Show loading, success, failure and empty states.
- Include revision conflict warnings.
- No non-functional buttons or fake charts.

**Gate:** Test each CRUD flow end-to-end before beginning the next module.

### Phase 8 — Enquiry CRM

**Tasks**

- Build public enquiry submission endpoint with server validation, anti-spam, duplicate submission protection and privacy notice.
- Save each enquiry in a unique protected JSON file.
- Build paginated admin list, filters, detail page, statuses, notes and safe CSV export.
- Add a configurable retention/deletion workflow.

**Gate:** Public visitors can submit an enquiry but cannot list/read any enquiry records; admin can manage them after authentication.

### Phase 9 — SEO and migration

**Tasks**

- Implement dynamic metadata, canonicals, Open Graph, sitemap and robots.
- Generate truthful LocalBusiness structured data from verified settings.
- Implement 301 redirect registry and URL migration rules.
- Exclude admin, preview, draft and thank-you pages from indexing.
- Validate published and unpublished blog lifecycle.
- Add Search Console verification instructions.

**Gate:** Sitemap, canonical, redirects, metadata and JSON-LD tests pass in production mode.

### Phase 10 — IIS deployment

**Tasks**

- Build standalone output on a compatible Windows environment or build target.
- Copy public assets and `.next/static` as required by standalone packaging.
- Configure persistent `DATA_DIR` outside deployment.
- Set service-account ACLs using a PowerShell script.
- Run one Node app process bound to `127.0.0.1` on a configurable port.
- Configure IIS URL Rewrite + ARR reverse proxy and HTTPS.
- Configure a Windows service wrapper such as WinSW/NSSM, restart policy and logs.
- Add safe health checks, backup-before-deploy and rollback instructions.

**Gate:** Test public routes, admin, APIs, uploads, persistence, restart and restore through the real IIS public hostname.

### Phase 11 — Quality assurance and launch

**Tasks**

- Run unit, integration, E2E and security tests.
- Run accessibility checks, keyboard-only tests and color contrast checks.
- Run Lighthouse mobile and Core Web Vitals checks; treat scores as targets, not guarantees.
- Test image upload sizes, network interruption and recovery.
- Test old URL redirects and Search Console inspection.
- Confirm owner-provided content and contact links.

**Gate:** All critical acceptance tests in Section 15 pass. Record any non-critical issue rather than claiming it is complete.

### Phase 12 — Handover

Deliver:

- `README-IIS.md`
- `ADMIN-GUIDE.md`
- `SUPABASE-SETUP.md`
- `SEO-GUIDE.md`
- `CACHING.md`
- `.env.example` (placeholders only)
- `web.config.example`
- `deploy-iis.ps1`
- `start-production.ps1`
- `backup-data.ps1`
- `restore-data.ps1`
- `create-data-dir.ps1`
- Initial admin/password setup instructions
- Backup/off-site recovery instructions
- Known limitations and deferred modules

---

## 15. Acceptance test checklist

### Public website

- [ ] Every approved public route loads through IIS.
- [ ] Header, mobile menu, footer and CTAs work.
- [ ] Actual venue images load from Supabase.
- [ ] Gallery category/filter/lightbox works by keyboard and touch.
- [ ] Blog list/details work for published posts only.
- [ ] Draft/unpublished posts cannot be opened anonymously.
- [ ] Contact and enquiry form validate on the server.
- [ ] Phone/WhatsApp links use owner-confirmed formats.
- [ ] No fake amenities, prices, testimonials, ratings, statistics or capacity.
- [ ] 404 and redirect behaviour is correct.

### CMS and security

- [ ] Owner login works; invalid credentials fail.
- [ ] Session rotation, expiry and logout work.
- [ ] Every admin API/action rejects anonymous access.
- [ ] CSRF/origin protections are tested.
- [ ] Blog/page/gallery CRUD works.
- [ ] Preview is protected and noindex.
- [ ] JSON revision conflicts are visible and recoverable.
- [ ] Upload/delete/replace operations are safe.
- [ ] Enquiries are private and CSV export is admin-only.
- [ ] Audit log contains no secrets or unnecessary personal data.

### JSON store and backup

- [ ] Data is outside deployment folders.
- [ ] Data persists after Node restart.
- [ ] Data persists after app redeployment.
- [ ] Concurrent mutations cannot silently overwrite each other.
- [ ] Corrupt JSON is preserved and reported, never silently emptied.
- [ ] Backup validates and restore has a pre-restore backup.
- [ ] Off-site encrypted backup exists and restore has been tested.
- [ ] Restore cannot run concurrently with normal writes.

### Supabase

- [ ] Public images are accessible by design.
- [ ] Draft/private media are not in a public bucket.
- [ ] Anonymous upload/delete are rejected.
- [ ] Service-role key is absent from client bundles and responses.
- [ ] Large upload can resume after network interruption.
- [ ] Missing/deleted objects do not silently break published pages.

### SEO

- [ ] Unique titles/descriptions and canonicals.
- [ ] Dynamic sitemap includes only published URLs.
- [ ] Publish/unpublish/slug change updates dependent content and sitemap.
- [ ] Old URLs redirect correctly without chains/loops.
- [ ] Admin/login/preview/thank-you/drafts are noindex and protected as appropriate.
- [ ] LocalBusiness JSON-LD contains verified facts only.
- [ ] No fake aggregate rating or misleading review markup.

### Design/accessibility/performance

- [ ] Test widths 360, 390, 768, 1024 and 1440px.
- [ ] No horizontal page overflow.
- [ ] Normal text contrast at least 4.5:1; large text at least 3:1.
- [ ] Keyboard focus visible and all controls keyboard-operable.
- [ ] Reduced-motion preference respected.
- [ ] Hero image is optimized and correctly prioritized.
- [ ] Mobile CTA and enquiry flow are easy to use.
- [ ] Lighthouse targets are measured on production-like hosting, not assumed.

---

## 16. Owner verification checklist

Before launch, the owner should confirm or supply:

- [ ] Full public business address and PIN code.
- [ ] Correct callable phone number.
- [ ] Separate WhatsApp-enabled number and country code, if available.
- [ ] Business email and who receives enquiries.
- [ ] Exact venue name(s) and whether AC/open-air options are currently offered.
- [ ] Guest capacity for each venue, if it will be advertised.
- [ ] Opening hours, if public.
- [ ] Catering availability and menu claims.
- [ ] Amenities and facilities actually offered.
- [ ] Event types currently accepted.
- [ ] Price/packages/advance/cancellation policy, only if displayed.
- [ ] Establishment year 2005, if displayed.
- [ ] Logo and real venue photos with permission.
- [ ] Video URLs, if any.
- [ ] Social profiles and Google Business Profile link.
- [ ] Testimonials and permission to publish names/photos.
- [ ] Privacy policy contact/retention wording.

The CMS should allow missing fields to remain empty and hidden until verified.

---

## 17. Copy-paste master instruction for the AI coding agent

```text
ROLE
Act as a senior Next.js architect, TypeScript engineer, UI/UX designer,
CMS engineer, Supabase Storage engineer, security engineer, SEO specialist
and Windows IIS deployment engineer.

PROJECT
Build and improve the existing DEV PALACE website at its configured production URL:
`APP_URL` or the Vercel production URL.
Business location: Gorakhpur, Uttar Pradesh, India.
Deployment: Vercel (Next.js).
Application data: JSON file storage is not persistent on Vercel; connect a persistent external store before relying on CMS writes.
Images: Supabase Storage only.

CORE BUSINESS RULE
DEV PALACE is a banquet/venue business. Do not describe it as a full-service
wedding planner or promise services that the owner has not verified. Do not
invent address, phone format, WhatsApp number, email, opening hours, guest
capacity, dimensions, pricing, packages, amenities, testimonials, review
ratings, customer counts or establishment facts. Missing values must be hidden.
The website accepts event enquiries; it does not confirm a reservation or
real-time availability. Do not add payments or a reservation engine.

WORKING METHOD — MANDATORY
Do not attempt to generate the entire site in one pass. First inspect the
existing repository and current live-site URL inventory. Produce an audit and
implementation plan. Then implement the phases in order, test each phase,
report exact files changed and wait for review before proceeding to the next
large phase. Never claim a test passed unless it was actually run.

PHASES
0. Existing project/site audit, business-facts register and old-to-new URL map.
1. Next.js/TypeScript foundation, environment validation, shared layouts,
   lint/typecheck/test/build scripts and health check.
2. JSON repository with Zod schemas, schema versioning, per-resource locking,
   atomic Windows-safe writes, optimistic revisions, backup and migrations.
3. Owner-only authentication, server-side authorization, session handling,
   rate limits, CSRF/origin checks, security headers and audit logging.
4. Global Dev Palace design system and reusable public/admin UI components.
5. Public pages rendered from validated JSON using Server Components by default.
6. Supabase image manager with safe upload, preview, replacement, deletion,
   public/private visibility rules and resumable uploads for large files.
7. CMS: settings, pages, homepage sections, gallery, venues, approved events,
   blogs, facilities, FAQs and genuine testimonials. Every module must work.
8. Public enquiry form and private JSON-based enquiry CRM. No fake booking success.
9. Metadata, canonicals, structured data, sitemap, robots, redirects and SEO tests.
10. Standalone production build, persistent DATA_DIR, Windows service, IIS ARR,
    HTTPS, logging, backup and rollback scripts.
11. End-to-end, security, accessibility, responsive, SEO and performance QA.
12. Admin guide, IIS guide, Supabase guide, SEO guide and handover report.

TECHNICAL REQUIREMENTS
- Use compatible stable releases at implementation time; pin exact dependencies
  and commit the lockfile. Do not use canary, beta or RC in production.
- Use Next.js App Router, strict TypeScript, Node.js runtime for filesystem work,
  Tailwind CSS v4 compatible setup and Zod validation.
- Do not use static export. Use standalone output where supported.
- Use one Node.js process only for the JSON store. No clustered workers or
  multiple instances share DATA_DIR.
- DATA_DIR must be configurable and outside public/, .next/, release folders
  and the Git repository.
- All filesystem operations live in server-only repository/services. No client
  component may import filesystem modules or receive internal file paths.
- Never directly overwrite live JSON unsafely. Use same-volume temp files,
  tested atomic replacement, locks, version checks, validation and backups.
- A corrupt file must be preserved and reported, never replaced with empty data.
- Prevent path traversal and request-controlled filesystem paths.
- Use repository interfaces so a future database migration does not change UI.
- Use a single documented Next.js cache/revalidation strategy. Public published
  content may be cached with precise tags; admin/drafts/private enquiries must
  never enter a public cache. Publishing must immediately invalidate every
  related page, blog slug, gallery section, metadata and sitemap record.

SUPABASE
- Use Supabase Storage only for media files, not app content records.
- The service-role key must be server-only and never returned to the browser.
- Public bucket only for approved published photographs. Draft/private media
  must be in a private bucket with authorized signed previews.
- Use unique immutable object paths, server-side validation, image optimization,
  orphan cleanup, safe replacement and reference-aware deletion.
- Use the currently recommended resumable upload method for larger files.
- Store storage path and image metadata in JSON; derive public URLs from config.

SECURITY
- No public registration, no default credentials, no hardcoded secrets.
- Use maintained password hashing and session/authentication libraries.
- Verify admin authorization independently in every Server Action and Route Handler.
- Implement secure HttpOnly/Secure/SameSite cookies, expiration, rotation,
  logout, rate limiting, CSRF/origin validation, input validation, safe rich text,
  upload checks, request limits and secure error responses.
- Keep enquiry JSON and backups inaccessible to public visitors.
- Never log passwords, session tokens, service-role keys or unnecessary customer data.

DESIGN SYSTEM — FOLLOW SECTION 12 AS A COMPLETE SPECIFICATION
- Treat Section 12 (Design Language v2) as the visual source of truth.
- Core brand: warm ivory + white + deep charcoal + royal berry/burgundy + antique gold.
- Blush, Haldi, Mehndi, dusty rose and muted teal are controlled event accents,
  not competing site-wide themes. Only use a theme after the event itself is owner-approved.
- Implement centralized CSS design tokens, responsive type scale, spacing,
  shadows, borders, radii, motion and semantic states. Tailwind v4 aliases must
  reference CSS variables; do not duplicate hex codes.
- Use no more than two main font families: an elegant editorial serif for
  selected headings and a readable sans-serif for body/UI.
- Make the homepage a venue-led editorial story with real photography, not a
  generic event-planner template or repeated stack of identical cards.
- Create page-specific layouts for About, Banquet Spaces, Venue Detail, Events,
  Wedding, Birthday, Gallery, Facilities, Catering (only if verified), Contact,
  Enquiry, Blog Listing and Blog Detail. Share components without making every
  page visually identical.
- Define a clear desktop header and accessible mobile navigation, high-contrast
  solid Berry primary CTA, light secondary CTA, restrained footer and distinct
  neutral admin interface.
- Photography must be genuine and owner-approved. Never present generated or
  stock venue imagery as real Dev Palace photography. Use labelled non-production
  placeholders until actual images are supplied.
- Event theme must be a validated enum (wedding, engagement, haldi, mehndi,
  birthday, anniversary, reception, baby-shower, corporate). Never accept raw
  admin-provided CSS, arbitrary hex colours or HTML styles.
- Define component states: hover, focus-visible, active, disabled, loading,
  validation error, empty and success. Do not rely on colour alone.
- Normal text contrast >= 4.5:1; large text >= 3:1. Check actual image overlays,
  gradients and text combinations. Respect prefers-reduced-motion and mobile
  touch targets.
- Test design at 360, 390, 768, 1024, 1280 and 1440px. Capture and review
  screenshots for homepage, venue, event theme, gallery, enquiry form and admin.
- Do not scale up page creation until representative pages pass visual review.

CONTENT AND SEO
- Keep old valuable URLs or implement one-hop permanent redirects.
- Use only owner-approved venue/event/facility details and actual venue photos.
- Do not publish empty event pages, thin AI articles or fabricated testimonials.
- Drafts are protected from anonymous access; noindex alone is not security.
- Build sitemap from current published pages/posts only, with truthful last-modified.
- Generate LocalBusiness structured data from verified settings only.
- Do not promise review stars or FAQ rich results; do not add self-serving
  aggregate rating markup for Dev Palace.

DELIVERY RULE
For every phase report:
1. What was implemented.
2. Exact files created/modified.
3. Commands/tests actually run and their results.
4. Any known limitation or deferred item.
5. What must be reviewed before moving to the next phase.

Do not leave fake buttons, dummy APIs, placeholder charts, non-functional CRUD,
empty admin modules or fabricated data. Do not delete existing content/routes
without documenting the migration and redirect impact. The project is complete
only after the full acceptance checklist passes on the production-like Windows/IIS
setup and the owner receives the deployment, admin and backup documentation.
```

---

## 18. Official references checked

- Next.js releases: https://github.com/vercel/next.js/releases
- React package/release information: https://www.npmjs.com/package/react and https://github.com/react/react/releases
- Tailwind CSS releases: https://github.com/tailwindlabs/tailwindcss/releases
- Node.js release schedule: https://nodejs.org/en/about/previous-releases
- Next.js self-hosting/caching: https://nextjs.org/docs/app/guides/self-hosting
- Next.js revalidation: https://nextjs.org/docs/app/getting-started/revalidating
- Supabase Storage resumable uploads: https://supabase.com/docs/guides/storage/uploads/resumable-uploads
- Supabase bucket visibility: https://supabase.com/docs/guides/storage/buckets/fundamentals
- Supabase Storage access control: https://supabase.com/docs/guides/storage/security/access-control
- Google LocalBusiness structured data: https://developers.google.com/search/docs/appearance/structured-data/local-business
- Google review snippet policy: https://developers.google.com/search/docs/appearance/structured-data/review-snippet
- Google FAQ rich-result changes: https://developers.google.com/search/blog/2023/08/howto-faq-changes
- WCAG contrast minimum: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum
- Microsoft IIS reverse proxy with ARR: https://learn.microsoft.com/en-us/iis/extensions/url-rewrite-module/reverse-proxy-with-url-rewrite-v2-and-application-request-routing

**Final advice:** Start with Phase 0. Do not let an AI coding agent jump straight to the UI before it has audited existing routes, verified the business facts, agreed on the single design system and proved that the JSON repository can safely persist data on Windows.
