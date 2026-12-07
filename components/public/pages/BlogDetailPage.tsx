'use client';

import React from 'react';
import { PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { AppLink } from '../../../lib/app-nav';
import { resolveBlogPost } from '../../../lib/blog-hi';
import { useLanguage } from '../../../lib/i18n';
import type { MediaItem, PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function BlogDetailPage({
  data,
  slug,
}: {
  data: PublicSiteBootstrap;
  slug: string;
}) {
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const basePost = data.blogs.find((b) => b.slug === slug);
  if (!basePost) {
    return (
      <PhotoHero
        media={data.media[0]}
        fallbackLabel={isHindi ? 'देव पैलेस जर्नल' : 'Dev Palace Journal'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'जर्नल' : 'Journal', to: '/blog' },
          { label: isHindi ? 'नहीं मिला' : 'Not Found' },
        ]}
        eyebrow={isHindi ? 'देव पैलेस जर्नल' : 'DEV PALACE JOURNAL'}
        title={isHindi ? 'लेख नहीं मिला' : 'Article Not Found'}
        description={
          isHindi
            ? 'यह लेख अभी प्रकाशित नहीं है या उपलब्ध नहीं है।'
            : 'This article may be unpublished or unavailable.'
        }
        maxWidthClass="max-w-2xl"
      >
        <PrimaryButton to="/blog">{isHindi ? 'जर्नल पर लौटें' : 'Back to Journal'}</PrimaryButton>
      </PhotoHero>
    );
  }

  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const post = resolveBlogPost(basePost, language);
  const img = mediaById.get(post.heroImageId || post.featuredImageId) || data.media[0];
  const related = [
    ...data.blogs.filter((b) => b.id !== post.id && b.category === basePost.category),
    ...data.blogs.filter((b) => b.id !== post.id && b.category !== basePost.category),
  ]
    .map((b) => resolveBlogPost(b, language))
    .slice(0, 3);
  const publishedDate = new Date(post.publishedAt);
  const updatedDate = new Date(post.updatedAt);
  const wasUpdated = updatedDate.getTime() > publishedDate.getTime();
  const dateFormatter = new Intl.DateTimeFormat(isHindi ? 'hi-IN' : 'en-IN', { dateStyle: 'medium' });

  return (
    <article className="bg-[var(--dp-white)]">
      <PhotoHero
        media={img}
        fallbackLabel={post.title}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'जर्नल' : 'Journal', to: '/blog' },
          { label: post.title },
        ]}
        eyebrow={post.category}
        title={post.title}
        description={post.excerpt}
        maxWidthClass="max-w-4xl"
        metaSlot={
          <div className="text-[13px] text-[#E8C98C] flex flex-wrap items-center justify-center gap-2">
            <span className="font-medium text-[#FFFDF9]">
              {isHindi ? 'देव पैलेस संपादकीय टीम' : post.authorName}
            </span>
            <span aria-hidden="true">·</span>
            <time dateTime={post.publishedAt}>{dateFormatter.format(publishedDate)}</time>
            {wasUpdated ? (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={post.updatedAt}>{dateFormatter.format(updatedDate)}</time>
                </span>
              </>
            ) : null}
            <span aria-hidden="true">·</span>
            <span>
              {isHindi ? `${post.readTimeMinutes} मिनट पढ़ें` : `${post.readTimeMinutes} min read`}
            </span>
          </div>
        }
      />

      <div className="dp-section-compact">
        <div className="dp-container max-w-4xl">
          <div className="max-w-[68ch] mx-auto space-y-6 text-[16px] leading-[1.8] text-[var(--dp-text-secondary)]">
            {post.blocks.map((block, idx) => {
              if (block.type === 'heading') {
                return (
                  <h2
                    key={idx}
                    className="font-display text-[28px] font-semibold text-[var(--dp-text)] pt-4"
                  >
                    {block.text}
                  </h2>
                );
              }
              if (block.type === 'list') {
                return (
                  <div key={idx} className="space-y-2.5">
                    {block.text ? (
                      <p className="font-semibold text-[var(--dp-text)]">{block.text}</p>
                    ) : null}
                    <ul className="list-disc pl-6 space-y-2">
                      {(block.items ?? []).map((it, j) => (
                        <li key={j}>{it}</li>
                      ))}
                    </ul>
                  </div>
                );
              }
              return <p key={idx}>{block.text}</p>;
            })}
          </div>

          <div className="mt-10 p-6 rounded-[16px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] flex flex-col sm:flex-row gap-4 sm:items-start">
            <span
              aria-hidden="true"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[var(--dp-border)] bg-[var(--dp-white)] font-display text-lg font-semibold text-[var(--event-accent-text)]"
            >
              DP
            </span>
            <div className="space-y-1.5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--dp-text-muted)]">
                {isHindi ? 'लेखक के बारे में' : 'About the author'}
              </p>
              <p className="font-display text-xl font-semibold text-[var(--dp-text)]">
                {isHindi ? 'देव पैलेस संपादकीय टीम' : post.authorName}
              </p>
              <p className="text-[14px] leading-[1.7] text-[var(--dp-text-secondary)]">
                {isHindi
                  ? 'खोराबर, गोरखपुर में देव पैलेस की वेन्यू टीम द्वारा लिखे गए योजना-नोट्स। उपलब्धता, वॉकथ्रू और रस्म से जुड़े सवालों के लिए सामान्य चेकलिस्ट पर निर्भर रहने के बजाय सीधे वेन्यू से संपर्क करें।'
                  : 'Planning notes written by the Dev Palace venue team in Khorabar, Gorakhpur. For availability, walkthroughs and ceremony-specific questions, contact the venue directly rather than relying on general checklists.'}
              </p>
              <AppLink
                to="/about"
                className="inline-block text-[13px] font-semibold text-[var(--event-accent-text)] underline-offset-4 hover:underline"
              >
                {isHindi ? 'देव पैलेस के बारे में' : 'About Dev Palace'}
              </AppLink>
            </div>
          </div>

          <nav
            aria-label={isHindi ? 'संबंधित वेन्यू पेज' : 'Related venue pages'}
            className="mt-10 pt-8 border-t border-[var(--dp-border)]"
          >
            <h2 className="font-display text-2xl font-semibold text-[var(--dp-text)] mb-5">
              {isHindi ? 'संबंधित वेन्यू पेज' : 'Related venue pages'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                {
                  to: '/banquet-spaces',
                  label: isHindi ? 'बैंक्वेट स्पेस और लॉन' : 'Banquet spaces & lawn',
                },
                {
                  to: '/banquet-hall-in-khorabar-gorakhpur',
                  label: isHindi ? 'खोराबर लोकेशन गाइड' : 'Khorabar location guide',
                },
                { to: '/book-now', label: isHindi ? 'तारीख के बारे में पूछें' : 'Enquire about a date' },
              ].map((link) => (
                <AppLink
                  key={link.to}
                  to={link.to}
                  className="px-4 py-3 rounded-[10px] border border-[var(--dp-border)] bg-[var(--dp-white)] text-[14px] font-medium text-[var(--dp-text)] hover:border-[var(--event-accent)] transition-colors"
                >
                  {link.label}
                </AppLink>
              ))}
            </div>
          </nav>

          <div className="mt-12 p-7 rounded-[16px] bg-[var(--dp-ivory)] border border-[var(--dp-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[var(--dp-text)]">
                {isHindi ? 'क्या आपके मन में कोई पसंदीदा तारीख है?' : 'Have a preferred celebration date in mind?'}
              </h2>
              <p className="text-[14px] text-[var(--dp-text-secondary)] mt-1">
                {isHindi
                  ? 'उपलब्धता के बारे में पूछने और वॉकथ्रू का समय तय करने के लिए देव पैलेस से संपर्क करें।'
                  : 'Reach out to Dev Palace to enquire about availability and arrange a walkthrough.'}
              </p>
            </div>
            <PrimaryButton to="/book-now">{isHindi ? 'पूछताछ भेजें' : 'Send Enquiry'}</PrimaryButton>
          </div>

          {related.length > 0 ? (
            <div className="mt-14 pt-10 border-t border-[var(--dp-border)]">
              <h2 className="font-display text-2xl font-semibold text-[var(--dp-text)] mb-6">
                {isHindi ? 'जर्नल से और' : 'More from the Journal'}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {related.map((r) => (
                  <AppLink
                    key={r.id}
                    to={`/blog/${r.slug}`}
                    className="p-5 rounded-[14px] border border-[var(--dp-border)] bg-[var(--dp-ivory)] hover:bg-[var(--dp-surface-soft)] transition-colors"
                  >
                    <p className="text-[12px] text-[var(--dp-text-muted)] mb-1">{r.category}</p>
                    <p className="font-display text-xl font-semibold text-[var(--dp-text)]">
                      {r.title}
                    </p>
                  </AppLink>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
