'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { BrandImage, HeroSecondaryButton, PhotoHero, PrimaryButton } from '../ui/BrandUi';
import { DP_EASE, StaggerCard, StaggerGrid } from '../ui/MotionPrimitives';
import { AppLink } from '../../../lib/app-nav';
import { resolveBlogPost } from '../../../lib/blog-hi';
import { useLanguage } from '../../../lib/i18n';
import type { PublicSiteBootstrap } from '../../../lib/shared/schemas';

export function BlogListPage({ data }: { data: PublicSiteBootstrap }) {
  const [selectedCat, setSelectedCat] = useState('all');
  const { language } = useLanguage();
  const isHindi = language === 'hi';
  const mediaById = new Map(data.media.map((m) => [m.id, m]));
  const heroPhoto =
    data.media.find((m) => m.category === 'open-air' || m.category === 'exterior') || data.media[0];

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(data.blogs.map((b) => b.category)))],
    [data.blogs],
  );
  const filtered = useMemo(
    () =>
      selectedCat === 'all'
        ? data.blogs
        : data.blogs.filter((b) => b.category === selectedCat),
    [data.blogs, selectedCat],
  );

  return (
    <div className="bg-[var(--dp-ivory)]">
      <PhotoHero
        media={heroPhoto}
        fallbackLabel={isHindi ? 'देव पैलेस जर्नल' : 'Dev Palace Journal'}
        breadcrumbs={[
          { label: isHindi ? 'होम' : 'Home', to: '/' },
          { label: isHindi ? 'जर्नल' : 'Journal' },
        ]}
        eyebrow={isHindi ? 'देव पैलेस जर्नल' : 'DEV PALACE JOURNAL'}
        title={
          isHindi
            ? 'वेन्यू और समारोह की योजना पर काम की बातें।'
            : 'Wedding and banquet planning guide for Gorakhpur families.'
        }
        description={
          isHindi
            ? 'गोरखपुर में शादी और पारिवारिक समारोह की तैयारी कर रहे परिवारों के लिए व्यावहारिक चेकलिस्ट और स्पेस की समझ।'
            : 'Practical checklists and space insights for families planning weddings and gatherings in Gorakhpur.'
        }
      >
        <div
          role="group"
          aria-label={isHindi ? 'जर्नल लेख छाँटें' : 'Filter journal articles'}
          className="inline-flex max-w-full flex-wrap justify-center gap-1.5 p-1.5 rounded-[22px] bg-black/35 border border-white/18 backdrop-blur-sm"
        >
          {categories.map((cat) => {
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`relative px-4 py-2 rounded-full text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-white' : 'text-[#F1E6E0] hover:text-white'
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="blog-cat-pill"
                    transition={{ duration: 0.22, ease: DP_EASE }}
                    className="absolute inset-0 rounded-full dp-btn-ceremony"
                    aria-hidden="true"
                  />
                ) : null}
                <span className="relative z-10">
                  {cat === 'all'
                    ? isHindi
                      ? 'सभी लेख'
                      : 'All Articles'
                    : isHindi
                      ? resolveBlogPost(
                          data.blogs.find((b) => b.category === cat) ?? data.blogs[0],
                          language,
                        ).category
                      : cat}
                </span>
              </button>
            );
          })}
        </div>
      </PhotoHero>

      <section className="dp-section">
        <div className="dp-container">
          {filtered.length === 0 ? (
            <div className="bg-[var(--dp-white)] rounded-[16px] border border-[var(--dp-border)] p-12 text-center">
              <p className="font-display text-2xl font-semibold">
                {isHindi ? 'अभी कोई लेख प्रकाशित नहीं है।' : 'No articles published yet.'}
              </p>
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filtered.map((basePost) => {
                const post = resolveBlogPost(basePost, language);
                const img = mediaById.get(post.featuredImageId);
                return (
                  <StaggerCard key={post.id}>
                    <article className="group h-full bg-[var(--dp-white)] rounded-[16px] border border-[var(--dp-border)] overflow-hidden flex flex-col shadow-[var(--dp-shadow-xs)] hover:shadow-[var(--dp-shadow-md)] transition-all duration-200 hover:-translate-y-0.5">
                      <div className="aspect-[16/9] overflow-hidden">
                        <BrandImage
                          media={img}
                          fallbackLabel={post.title}
                          showSampleTag
                          className="transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />
                      </div>
                      <div className="p-5 sm:p-7 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[12px] text-[var(--dp-text-muted)] flex flex-wrap items-center gap-x-2 gap-y-1 mb-2.5">
                            <span>{post.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {new Date(post.publishedAt).toLocaleDateString(isHindi ? 'hi-IN' : 'en-IN', {
                                dateStyle: 'medium',
                              })}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {post.readTimeMinutes} {isHindi ? 'मिनट पढ़ें' : 'min read'}
                            </span>
                          </div>
                          <h2 className="font-display text-[23px] sm:text-[28px] font-semibold leading-[1.18] text-[var(--dp-text)]">
                            <AppLink
                              to={`/blog/${post.slug}`}
                              className="hover:text-[var(--dp-berry-dark)] transition-colors"
                            >
                              {post.title}
                            </AppLink>
                          </h2>
                          <p className="mt-3 text-[15px] leading-[1.7] text-[var(--dp-text-secondary)]">
                            {post.excerpt}
                          </p>
                        </div>
                        <div className="mt-6 pt-4 border-t border-[var(--dp-border)]">
                          <AppLink
                            to={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--dp-berry-dark)] hover:underline"
                          >
                            <span>{isHindi ? 'लेख पढ़ें' : 'Read article'}</span>
                            <ArrowRight
                              className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-1"
                              aria-hidden="true"
                            />
                          </AppLink>
                        </div>
                      </div>
                    </article>
                  </StaggerCard>
                );
              })}
            </StaggerGrid>
          )}
        </div>
      </section>
    </div>
  );
}
