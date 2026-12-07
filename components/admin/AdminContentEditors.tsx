'use client'

import React, { useEffect, useState } from 'react';
import { Eye, Plus, Trash2, X } from 'lucide-react';
import { EVENT_THEMES } from '../../config/eventThemes';
import { MediaPicker } from './MediaPicker';
import {
  EVENT_THEME_KEYS,
  type BlogBlock,
  type BlogPost,
  type EventOffering,
  type FacilityItem,
  type FaqItem,
  type MediaItem,
  type PageContent,
  type VenueSpace,
} from '../../lib/shared/schemas';

const fieldCls =
  'w-full px-3 py-2 rounded-[8px] border border-[var(--dp-border-strong)] bg-white text-[14px] text-[var(--dp-text)] focus:border-[var(--dp-berry)] focus:outline-none';
const labelCls = 'block text-[12px] font-semibold text-[var(--dp-text-secondary)] mb-1';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] text-[13px] font-semibold bg-[var(--dp-berry-dark)] text-white hover:bg-[var(--dp-berry-deep)] disabled:opacity-50 cursor-pointer';

export function PagesAndFaqsEditor({
  apiFetch,
  onSaved,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onSaved: (msg: string) => void;
}) {
  const [pages, setPages] = useState<PageContent | null>(null);
  const [facilities, setFacilities] = useState<FacilityItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<PageContent>('/api/admin/pages'),
      apiFetch<FacilityItem[]>('/api/admin/facilities'),
      apiFetch<FaqItem[]>('/api/admin/faqs'),
      apiFetch<MediaItem[]>('/api/admin/media'),
    ]).then(([p, fac, fq, med]) => {
      setPages(p);
      setFacilities(fac);
      setFaqs(fq);
      setMedia(med);
    });
  }, [apiFetch]);

  if (!pages) {
    return <p className="text-sm text-[var(--dp-text-muted)]">Loading page content...</p>;
  }

  async function savePages() {
    if (!pages) return;
    setSaving(true);
    try {
      const updated = await apiFetch<PageContent>('/api/admin/pages', {
        method: 'PUT',
        body: JSON.stringify(pages),
      });
      setPages(updated);
      onSaved('Homepage, About, and Legal copy saved.');
    } finally {
      setSaving(false);
    }
  }

  async function saveFacilitiesAndFaqs() {
    setSaving(true);
    try {
      const [savedFac, savedFaq] = await Promise.all([
        apiFetch<FacilityItem[]>('/api/admin/facilities', {
          method: 'PUT',
          body: JSON.stringify(facilities),
        }),
        apiFetch<FaqItem[]>('/api/admin/faqs', {
          method: 'PUT',
          body: JSON.stringify(faqs),
        }),
      ]);
      setFacilities(savedFac);
      setFaqs(savedFaq);
      onSaved('Facilities and FAQs updated.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--dp-border)] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--dp-text)]">Homepage &amp; Editorial Copy</h2>
            <p className="text-[13px] text-[var(--dp-text-muted)]">
              Public text rendered on `/` and `/about`. Revision #{pages.revision}
            </p>
          </div>
          <button type="button" onClick={savePages} disabled={saving} className={btnPrimary}>
            Save Page Copy
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Hero Eyebrow</label>
            <input
              value={pages.home.heroEyebrow}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, heroEyebrow: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
          <div>
            <MediaPicker
              apiFetch={apiFetch}
              media={media}
              value={pages.home.heroImageId}
              onChange={(imageId) =>
                setPages({ ...pages, home: { ...pages.home, heroImageId: imageId } })
              }
              onMediaAdded={(item) => setMedia((current) => [item, ...current])}
              allowAutomatic
              automaticLabel="Automatic (first featured gallery photograph)"
              label="Homepage hero photograph"
              help="Falls back to the first featured photograph in the gallery."
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Hero Headline (H1)</label>
            <input
              value={pages.home.heroHeadline}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, heroHeadline: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Hero Subheadline</label>
            <textarea
              rows={2}
              value={pages.home.heroSubheadline}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, heroSubheadline: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>Intro Heading</label>
            <input
              value={pages.home.introHeading}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, introHeading: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
          <div>
            <label className={labelCls}>CTA Banner Heading</label>
            <input
              value={pages.home.ctaBannerHeading}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, ctaBannerHeading: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Intro Body Copy</label>
            <textarea
              rows={3}
              value={pages.home.introBody}
              onChange={(e) =>
                setPages({ ...pages, home: { ...pages.home, introBody: e.target.value } })
              }
              className={fieldCls}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--dp-border)] space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-[var(--dp-text)]">Gallery &amp; About page photographs</h3>
            <p className="text-[12px] text-[var(--dp-text-muted)]">
              These slots control the large photographs on the public Gallery and About pages.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <MediaPicker
              apiFetch={apiFetch}
              media={media}
              value={pages.images.galleryHeroImageId}
              onChange={(imageId) =>
                setPages({ ...pages, images: { ...pages.images, galleryHeroImageId: imageId } })
              }
              onMediaAdded={(item) => setMedia((current) => [item, ...current])}
              allowAutomatic
              automaticLabel="Automatic (first featured gallery photograph)"
              label="Gallery hero photograph"
            />
            <MediaPicker
              apiFetch={apiFetch}
              media={media}
              value={pages.images.aboutHeroImageId}
              onChange={(imageId) =>
                setPages({ ...pages, images: { ...pages.images, aboutHeroImageId: imageId } })
              }
              onMediaAdded={(item) => setMedia((current) => [item, ...current])}
              allowAutomatic
              automaticLabel="Automatic (first gallery photograph)"
              label="About hero photograph"
            />
            <MediaPicker
              apiFetch={apiFetch}
              media={media}
              value={pages.images.aboutSecondaryImageId}
              onChange={(imageId) =>
                setPages({ ...pages, images: { ...pages.images, aboutSecondaryImageId: imageId } })
              }
              onMediaAdded={(item) => setMedia((current) => [item, ...current])}
              allowAutomatic
              automaticLabel="Automatic (second gallery photograph)"
              label="About secondary photograph"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-6 text-[13px]">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={pages.catering.enabled}
              onChange={(e) =>
                setPages({
                  ...pages,
                  catering: { ...pages.catering, enabled: e.target.checked },
                  home: { ...pages.home, showCateringSection: e.target.checked },
                })
              }
            />
            <span>Publish Catering Page &amp; Enquiry Option (owner verified)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={pages.home.showTestimonialsSection}
              onChange={(e) =>
                setPages({
                  ...pages,
                  home: { ...pages.home, showTestimonialsSection: e.target.checked },
                })
              }
            />
            <span>Show Testimonials Section (only if permissioned quotes exist)</span>
          </label>
        </div>
      </section>

      {/* Facilities & FAQs */}
      <section className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[var(--dp-border)] pb-4">
          <div>
            <h2 className="text-lg font-semibold text-[var(--dp-text)]">Facilities &amp; FAQs</h2>
            <p className="text-[13px] text-[var(--dp-text-muted)]">
              Verify amenities before publishing them publicly.
            </p>
          </div>
          <button
            type="button"
            onClick={saveFacilitiesAndFaqs}
            disabled={saving}
            className={btnPrimary}
          >
            Save Facilities &amp; FAQs
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">Facilities ({facilities.length})</h3>
            <button
              type="button"
              onClick={() =>
                setFacilities([
                  ...facilities,
                  {
                    id: `fac_${Date.now()}`,
                    title: 'New Verified Facility',
                    description: 'Describe this facility factually.',
                    category: 'hospitality',
                    published: false,
                    verificationStatus: 'pending-verification',
                    sortOrder: facilities.length + 1,
                  },
                ])
              }
              className="text-[13px] font-semibold text-[var(--dp-berry-dark)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Facility
            </button>
          </div>
          {facilities.map((fac, idx) => (
            <div
              key={fac.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 p-4 rounded-[10px] border border-[var(--dp-border)] bg-[#FAF9F7]"
            >
              <div className="md:col-span-4">
                <label className={labelCls}>Title</label>
                <input
                  value={fac.title}
                  onChange={(e) => {
                    const next = [...facilities];
                    next[idx] = { ...fac, title: e.target.value };
                    setFacilities(next);
                  }}
                  className={fieldCls}
                />
              </div>
              <div className="md:col-span-5">
                <label className={labelCls}>Description</label>
                <input
                  value={fac.description}
                  onChange={(e) => {
                    const next = [...facilities];
                    next[idx] = { ...fac, description: e.target.value };
                    setFacilities(next);
                  }}
                  className={fieldCls}
                />
              </div>
              <div className="md:col-span-3 flex items-end justify-between gap-2">
                <label className="text-[12px] inline-flex items-center gap-1.5 pb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fac.published}
                    onChange={(e) => {
                      const next = [...facilities];
                      next[idx] = {
                        ...fac,
                        published: e.target.checked,
                        verificationStatus: e.target.checked ? 'confirmed' : fac.verificationStatus,
                      };
                      setFacilities(next);
                    }}
                  />
                  <span>Published</span>
                </label>
                <button
                  type="button"
                  aria-label={`Remove ${fac.title}`}
                  onClick={() => setFacilities(facilities.filter((f) => f.id !== fac.id))}
                  className="p-2 text-[var(--dp-error)] hover:bg-[var(--dp-error-soft)] rounded-[6px] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4 pt-4 border-t border-[var(--dp-border)]">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold">FAQs ({faqs.length})</h3>
            <button
              type="button"
              onClick={() =>
                setFaqs([
                  ...faqs,
                  {
                    id: `faq_${Date.now()}`,
                    question: 'New Visitor Question?',
                    answer: 'Provide a clear, factual answer.',
                    published: true,
                    sortOrder: faqs.length + 1,
                  },
                ])
              }
              className="text-[13px] font-semibold text-[var(--dp-berry-dark)] inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add FAQ
            </button>
          </div>
          {faqs.map((fq, idx) => (
            <div
              key={fq.id}
              className="p-4 rounded-[10px] border border-[var(--dp-border)] bg-[#FAF9F7] space-y-3"
            >
              <div className="flex items-center justify-between gap-3">
                <input
                  value={fq.question}
                  onChange={(e) => {
                    const next = [...faqs];
                    next[idx] = { ...fq, question: e.target.value };
                    setFaqs(next);
                  }}
                  className={fieldCls}
                />
                <button
                  type="button"
                  onClick={() => setFaqs(faqs.filter((item) => item.id !== fq.id))}
                  className="p-2 text-[var(--dp-error)] hover:bg-[var(--dp-error-soft)] rounded-[6px] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <textarea
                rows={2}
                value={fq.answer}
                onChange={(e) => {
                  const next = [...faqs];
                  next[idx] = { ...fq, answer: e.target.value };
                  setFaqs(next);
                }}
                className={fieldCls}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function SpacesAndEventsEditor({
  apiFetch,
  onSaved,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onSaved: (msg: string) => void;
}) {
  const [spaces, setSpaces] = useState<VenueSpace[]>([]);
  const [events, setEvents] = useState<EventOffering[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<VenueSpace[]>('/api/admin/spaces'),
      apiFetch<EventOffering[]>('/api/admin/events'),
      apiFetch<MediaItem[]>('/api/admin/media'),
    ]).then(([sp, ev, med]) => {
      setSpaces(sp);
      setEvents(ev);
      setMedia(med);
    });
  }, [apiFetch]);

  async function handleSaveAll() {
    setSaving(true);
    try {
      const [sp, ev] = await Promise.all([
        apiFetch<VenueSpace[]>('/api/admin/spaces', {
          method: 'PUT',
          body: JSON.stringify(spaces),
        }),
        apiFetch<EventOffering[]>('/api/admin/events', {
          method: 'PUT',
          body: JSON.stringify(events),
        }),
      ]);
      setSpaces(sp);
      setEvents(ev);
      onSaved('Banquet spaces and event themes saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--dp-text)]">
            Banquet Spaces &amp; Event Offerings
          </h2>
          <p className="text-[13px] text-[var(--dp-text-muted)]">
            Event themes are restricted to validated Dev Palace theme keys.
          </p>
        </div>
        <button type="button" onClick={handleSaveAll} disabled={saving} className={btnPrimary}>
          Save Spaces &amp; Events
        </button>
      </div>

      <div className="space-y-5">
        {spaces.map((sp, idx) => (
          <div
            key={sp.id}
            className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-semibold text-[var(--dp-text)]">{sp.name}</h3>
              <label className="text-[13px] inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sp.published}
                  onChange={(e) => {
                    const next = [...spaces];
                    next[idx] = { ...sp, published: e.target.checked };
                    setSpaces(next);
                  }}
                />
                <span>Published</span>
              </label>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className={labelCls}>Space Name</label>
                <input
                  value={sp.name}
                  onChange={(e) => {
                    const next = [...spaces];
                    next[idx] = { ...sp, name: e.target.value };
                    setSpaces(next);
                  }}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className={labelCls}>Verified Capacity Note</label>
                <input
                  value={sp.capacityNote}
                  onChange={(e) => {
                    const next = [...spaces];
                    next[idx] = { ...sp, capacityNote: e.target.value };
                    setSpaces(next);
                  }}
                  className={fieldCls}
                />
              </div>
              <div>
                <MediaPicker
                  apiFetch={apiFetch}
                  media={media}
                  value={sp.imageId}
                  onChange={(imageId) => {
                    const next = [...spaces];
                    next[idx] = { ...sp, imageId };
                    setSpaces(next);
                  }}
                  onMediaAdded={(item) => setMedia((current) => [item, ...current])}
                  label="Primary photograph"
                />
              </div>
              <div className="md:col-span-3">
                <label className={labelCls}>Description</label>
                <textarea
                  rows={2}
                  value={sp.description}
                  onChange={(e) => {
                    const next = [...spaces];
                    next[idx] = { ...sp, description: e.target.value };
                    setSpaces(next);
                  }}
                  className={fieldCls}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-5">
        <h3 className="text-base font-semibold text-[var(--dp-text)]">Approved Events</h3>
        {events.map((ev, idx) => {
          const theme = EVENT_THEMES[ev.themeKey];
          return (
            <div
              key={ev.id}
              className="bg-white rounded-[14px] border border-[var(--dp-border)] p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="w-4 h-4 rounded-[4px] border border-black/10"
                    style={{ backgroundColor: theme.accentHex }}
                    aria-hidden="true"
                  />
                  <h4 className="font-semibold text-[var(--dp-text)]">{ev.title}</h4>
                </div>
                <label className="text-[13px] inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ev.published}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, published: e.target.checked };
                      setEvents(next);
                    }}
                  />
                  <span>Published publicly</span>
                </label>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Event Title</label>
                  <input
                    value={ev.title}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, title: e.target.value };
                      setEvents(next);
                    }}
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Controlled Theme Key</label>
                  <select
                    value={ev.themeKey}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = {
                        ...ev,
                        themeKey: e.target.value as EventOffering['themeKey'],
                      };
                      setEvents(next);
                    }}
                    className={fieldCls}
                  >
                    {EVENT_THEME_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {EVENT_THEMES[k].label} ({k})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <MediaPicker
                    apiFetch={apiFetch}
                    media={media}
                    value={ev.imageId}
                    onChange={(imageId) => {
                      const next = [...events];
                      next[idx] = { ...ev, imageId };
                      setEvents(next);
                    }}
                    onMediaAdded={(item) => setMedia((current) => [item, ...current])}
                    label="Event photograph"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className={labelCls}>Summary</label>
                  <textarea
                    rows={2}
                    value={ev.summary}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, summary: e.target.value };
                      setEvents(next);
                    }}
                    className={fieldCls}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}


export function BlogCmsEditor({
  apiFetch,
  onSaved,
  onError,
}: {
  apiFetch: <T>(url: string, opts?: RequestInit) => Promise<T>;
  onSaved: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [editing, setEditing] = useState<BlogPost | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const load = () =>
    Promise.all([
      apiFetch<BlogPost[]>('/api/admin/blogs'),
      apiFetch<MediaItem[]>('/api/admin/media'),
    ]).then(([p, m]) => {
      setPosts(p);
      setMedia(m);
    });

  useEffect(() => {
    load();
  }, [apiFetch]);

  function startNewPost() {
    const now = new Date().toISOString();
    setEditing({
      id: `blog_${Date.now()}`,
      slug: `article-${Date.now()}`,
      title: '',
      excerpt: '',
      category: 'Venue Guidance',
      authorName: 'Dev Palace Editorial',
      readTimeMinutes: 3,
      featuredImageId: media[0]?.id || 'media-hero-hall',
      blocks: [{ type: 'paragraph', text: '' }],
      published: false,
      publishedAt: now,
      updatedAt: now,
      seoTitle: '',
      seoDescription: '',
      revision: 1,
    });
  }

  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    try {
      const saved = await apiFetch<BlogPost[]>('/api/admin/blogs', {
        method: 'POST',
        body: JSON.stringify(editing),
      });
      setPosts(saved);
      setEditing(null);
      onSaved('Journal article saved.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save article.');
    }
  }

  async function deletePost(id: string) {
    await apiFetch(`/api/admin/blogs/${id}`, { method: 'DELETE' });
    setPosts((cur) => cur.filter((p) => p.id !== id));
    onSaved('Article deleted.');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--dp-text)]">Journal Articles</h2>
          <p className="text-[13px] text-[var(--dp-text-muted)]">
            Draft articles stay hidden from anonymous visitors and sitemap.xml until published.
          </p>
        </div>
        <button type="button" onClick={startNewPost} className={btnPrimary}>
          <Plus className="w-4 h-4" /> New Article
        </button>
      </div>

      {editing ? (
        <form
          onSubmit={savePost}
          className="bg-white rounded-[14px] border border-[var(--dp-border)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[var(--dp-border)] pb-3">
            <h3 className="font-semibold">Article Editor</h3>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPreviewing(true)}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--dp-berry-dark)] cursor-pointer"
              >
                <Eye className="w-4 h-4" /> Preview Layout
              </button>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-[13px] text-[var(--dp-text-muted)] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Title *</label>
              <input
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>URL Slug *</label>
              <input
                required
                value={editing.slug}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                  })
                }
                className={fieldCls}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <input
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <MediaPicker
                apiFetch={apiFetch}
                media={media}
                value={editing.featuredImageId}
                onChange={(imageId) => setEditing({ ...editing, featuredImageId: imageId })}
                onMediaAdded={(item) => setMedia((current) => [item, ...current])}
                label="Featured image"
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Excerpt *</label>
              <textarea
                rows={2}
                required
                value={editing.excerpt}
                onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                className={fieldCls}
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className={labelCls}>Structured Content Blocks</label>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    blocks: [...editing.blocks, { type: 'paragraph', text: '' }],
                  })
                }
                className="text-[12px] font-semibold text-[var(--dp-berry-dark)] cursor-pointer"
              >
                + Add Block
              </button>
            </div>
            {editing.blocks.map((blk, i) => (
              <div key={i} className="p-3 rounded-[9px] border border-[var(--dp-border)] space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={blk.type}
                    onChange={(e) => {
                      const next = [...editing.blocks];
                      next[i] = { ...blk, type: e.target.value as BlogBlock['type'] };
                      setEditing({ ...editing, blocks: next });
                    }}
                    className="px-2.5 py-1 rounded-[6px] border border-[var(--dp-border)] text-[12px]"
                  >
                    <option value="paragraph">Paragraph</option>
                    <option value="heading">Section Heading (H2)</option>
                  </select>
                  {editing.blocks.length > 1 ? (
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          blocks: editing.blocks.filter((_, j) => j !== i),
                        })
                      }
                      className="text-[12px] text-[var(--dp-error)] cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <textarea
                  rows={2}
                  value={blk.text}
                  onChange={(e) => {
                    const next = [...editing.blocks];
                    next[i] = { ...blk, text: e.target.value };
                    setEditing({ ...editing, blocks: next });
                  }}
                  className={fieldCls}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--dp-border)]">
            <label className="inline-flex items-center gap-2 text-[13px] cursor-pointer">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              />
              <span>Publish publicly &amp; include in sitemap.xml</span>
            </label>
            <button type="submit" className={btnPrimary}>
              Save Article
            </button>
          </div>
        </form>
      ) : null}

      <div className="bg-white rounded-[14px] border border-[var(--dp-border)] divide-y divide-[var(--dp-border)]">
        {posts.map((post) => (
          <div
            key={post.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <div className="text-[12px] text-[var(--dp-text-muted)] flex items-center gap-2">
                <span
                  className={
                    post.published ? 'text-[var(--dp-success)] font-semibold' : 'text-[var(--dp-warning)] font-semibold'
                  }
                >
                  {post.published ? 'Published' : 'Draft'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{post.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-[11px]">/blog/{post.slug}</span>
              </div>
              <p className="font-semibold text-[var(--dp-text)] mt-1">{post.title}</p>
            </div>
            <div className="flex items-center gap-4 text-[13px] shrink-0">
              <button
                type="button"
                onClick={() => setEditing(post)}
                className="font-semibold text-[var(--dp-berry-dark)] hover:underline cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => deletePost(post.id)}
                className="text-[var(--dp-error)] hover:underline cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Article Preview Modal */}
      {previewing && editing ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-[var(--dp-white)] max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-[16px] p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-[var(--dp-border)] pb-3">
              <span className="text-[12px] font-semibold uppercase tracking-wider text-[var(--dp-text-muted)]">
                Article Layout Preview (Noindex)
              </span>
              <button
                type="button"
                onClick={() => setPreviewing(false)}
                className="p-1.5 rounded-[6px] hover:bg-[var(--dp-surface-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <h1 className="font-display text-3xl font-semibold text-[var(--dp-text)]">
              {editing.title || 'Untitled Article'}
            </h1>
            <p className="text-[15px] text-[var(--dp-text-secondary)]">{editing.excerpt}</p>
            <div className="space-y-4 text-[15px] leading-[1.75] text-[var(--dp-text-secondary)]">
              {editing.blocks.map((b, idx) =>
                b.type === 'heading' ? (
                  <h2 key={idx} className="font-display text-2xl font-semibold text-[var(--dp-text)]">
                    {b.text}
                  </h2>
                ) : (
                  <p key={idx}>{b.text}</p>
                ),
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}