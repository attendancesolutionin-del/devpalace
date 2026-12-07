import { z } from 'zod';

export const EVENT_THEME_KEYS = [
  'wedding',
  'engagement',
  'haldi',
  'mehndi',
  'sangeet',
  'birthday',
  'anniversary',
  'reception',
  'baby-shower',
  'corporate',
  'party',
] as const;

export type EventThemeKey = (typeof EVENT_THEME_KEYS)[number];
export const EventThemeKeySchema = z.enum(EVENT_THEME_KEYS);

export const VERIFICATION_STATUSES = ['confirmed', 'pending-verification'] as const;
export const VerificationStatusSchema = z.enum(VERIFICATION_STATUSES);
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;

export const ENQUIRY_STATUSES = ['new', 'contacted', 'follow-up', 'converted', 'closed'] as const;
export const EnquiryStatusSchema = z.enum(ENQUIRY_STATUSES);
export type EnquiryStatus = z.infer<typeof EnquiryStatusSchema>;

export const MEDIA_CATEGORIES = [
  'banquet-hall',
  'open-air',
  'wedding',
  'haldi',
  'mehndi',
  'sangeet',
  'birthday',
  'reception',
  'catering',
  'exterior',
] as const;
export const MediaCategorySchema = z.enum(MEDIA_CATEGORIES);
export type MediaCategory = z.infer<typeof MediaCategorySchema>;

export const BusinessSettingsSchema = z.object({
  schemaVersion: z.literal(1),
  revision: z.number().int().nonnegative(),
  brandName: z.string().min(1).max(80),
  descriptor: z.string().min(1).max(120),
  city: z.string().min(1).max(80),
  state: z.string().min(1).max(80),
  country: z.string().min(1).max(80),
  ownerName: z.string().max(80),
  landmark: z.string().max(200),
  streetAddress: z.string().max(240),
  pinCode: z.string().max(16),
  addressVerified: z.boolean(),
  establishedYear: z.string().max(10),
  showEstablishedYear: z.boolean(),
  googleBusinessProfileUrl: z.string().max(300),
  gscVerificationToken: z.string().max(160),
  updatedAt: z.string(),
});
export type BusinessSettings = z.infer<typeof BusinessSettingsSchema>;

export const ContactSettingsSchema = z.object({
  schemaVersion: z.literal(1),
  revision: z.number().int().nonnegative(),
  displayPhone: z.string().max(40),
  callablePhone: z.string().max(30),
  showCallButton: z.boolean(),
  whatsappNumber: z.string().max(30),
  showWhatsappButton: z.boolean(),
  email: z.string().max(120),
  openingHours: z.string().max(160),
  mapEmbedUrl: z.string().max(400),
  instagramUrl: z.string().max(240),
  facebookUrl: z.string().max(240),
  youtubeUrl: z.string().max(240),
  updatedAt: z.string(),
});
export type ContactSettings = z.infer<typeof ContactSettingsSchema>;

/**
 * Public call / WhatsApp button taps, recorded server-side so the owner can see
 * which pages actually convert visitors into conversations.
 */
export const CONTACT_CTA_KINDS = ['call', 'whatsapp'] as const;
export const ContactCtaKindSchema = z.enum(CONTACT_CTA_KINDS);
export type ContactCtaKind = z.infer<typeof ContactCtaKindSchema>;

export const CONTACT_CTA_LANGUAGES = ['en', 'hi'] as const;
export const ContactCtaLanguageSchema = z.enum(CONTACT_CTA_LANGUAGES);
export type ContactCtaLanguage = z.infer<typeof ContactCtaLanguageSchema>;

export const ContactCtaEventSchema = z.object({
  id: z.string().min(1),
  kind: ContactCtaKindSchema,
  pageSlug: z.string().min(1).max(120),
  language: ContactCtaLanguageSchema,
  device: z.enum(['mobile', 'desktop', 'tablet', 'unknown']),
  createdAt: z.string(),
});
export type ContactCtaEvent = z.infer<typeof ContactCtaEventSchema>;

export const ContactCtaClickInputSchema = z.object({
  kind: ContactCtaKindSchema,
  pageSlug: z.string().trim().min(1).max(120).optional().default('/'),
  language: ContactCtaLanguageSchema.optional().default('en'),
});
export type ContactCtaClickInput = z.infer<typeof ContactCtaClickInputSchema>;

export const MediaItemSchema = z.object({
  id: z.string().min(1),
  storageProvider: z.enum(['asset', 'local', 'supabase']),
  storagePath: z.string().min(1),
  url: z.string().min(1),
  altText: z.string().min(1).max(240),
  caption: z.string().max(240),
  category: MediaCategorySchema,
  mimeType: z.string().min(1),
  thumbUrl: z.string().max(600).optional().default(''),
  thumbPath: z.string().max(400).optional().default(''),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().nonnegative(),
  focalPointX: z.number().min(0).max(100),
  focalPointY: z.number().min(0).max(100),
  published: z.boolean(),
  featured: z.boolean(),
  isSamplePreview: z.boolean(),
  sortOrder: z.number().int(),
  uploadedAt: z.string(),
  updatedAt: z.string(),
  revision: z.number().int().nonnegative(),
});
export type MediaItem = z.infer<typeof MediaItemSchema>;

/**
 * Editable metadata only. Storage keys and derivatives are owned by the server
 * so a CMS save can never repoint a record at an arbitrary URL.
 */
export const MediaUpdateInputSchema = z.object({
  revision: z.number().int().nonnegative(),
  altText: z.string().trim().min(3, 'Alt text is required').max(240),
  caption: z.string().trim().max(240).optional().default(''),
  category: MediaCategorySchema,
  focalPointX: z.number().min(0).max(100).optional().default(50),
  focalPointY: z.number().min(0).max(100).optional().default(50),
  published: z.boolean().optional().default(true),
  featured: z.boolean().optional().default(false),
  isSamplePreview: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional(),
});
export type MediaUpdateInput = z.infer<typeof MediaUpdateInputSchema>;

export const PageImagesSchema = z.object({
  galleryHeroImageId: z.string().max(160).optional().default(''),
  aboutHeroImageId: z.string().max(160).optional().default(''),
  aboutSecondaryImageId: z.string().max(160).optional().default(''),
});
export type PageImages = z.infer<typeof PageImagesSchema>;

export const VenueSpaceSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).max(100),
  name: z.string().min(1).max(120),
  category: z.enum(['ac-hall', 'open-air']),
  tagline: z.string().max(160),
  shortDescription: z.string().min(1).max(360),
  description: z.string().min(1).max(2000),
  capacityNote: z.string().max(160),
  dimensionsNote: z.string().max(160),
  features: z.array(z.string().max(120)).max(12),
  imageId: z.string().min(1),
  heroImageId: z.string().min(1).optional(),
  published: z.boolean(),
  verificationStatus: VerificationStatusSchema,
  sortOrder: z.number().int(),
  updatedAt: z.string(),
  revision: z.number().int().nonnegative(),
});
export type VenueSpace = z.infer<typeof VenueSpaceSchema>;

export const CeremonyFlowStepSchema = z.object({
  phase: z.string().min(1).max(60),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(400),
  spaceFit: z.string().max(120).optional().default(''),
});
export type CeremonyFlowStep = z.infer<typeof CeremonyFlowStepSchema>;

export const EventOfferingSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).max(100),
  title: z.string().min(1).max(120),
  themeKey: EventThemeKeySchema,
  summary: z.string().min(1).max(320),
  description: z.string().min(1).max(2000),
  highlights: z.array(z.string().max(160)).max(10),
  ceremonyFlow: z.array(CeremonyFlowStepSchema).max(6).optional(),
  imageId: z.string().min(1),
  heroImageId: z.string().min(1).optional(),
  dedicatedPath: z.string().max(120),
  seoKeywords: z.array(z.string().max(80)).max(12).optional().default([]),
  published: z.boolean(),
  verificationStatus: VerificationStatusSchema,
  sortOrder: z.number().int(),
  updatedAt: z.string(),
  revision: z.number().int().nonnegative(),
});
export type EventOffering = z.infer<typeof EventOfferingSchema>;

export const FacilityItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(120),
  description: z.string().min(1).max(360),
  category: z.enum(['space', 'comfort', 'hospitality', 'access']),
  published: z.boolean(),
  verificationStatus: VerificationStatusSchema,
  sortOrder: z.number().int(),
});
export type FacilityItem = z.infer<typeof FacilityItemSchema>;

export const FaqItemSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1).max(240),
  answer: z.string().min(1).max(1200),
  published: z.boolean(),
  sortOrder: z.number().int(),
});
export type FaqItem = z.infer<typeof FaqItemSchema>;

export const TestimonialItemSchema = z.object({
  id: z.string().min(1),
  guestName: z.string().min(1).max(100),
  eventLabel: z.string().min(1).max(100),
  quote: z.string().min(1).max(600),
  permissionVerified: z.boolean(),
  published: z.boolean(),
  createdAt: z.string(),
});
export type TestimonialItem = z.infer<typeof TestimonialItemSchema>;

export const BlogBlockSchema = z.object({
  type: z.enum(['paragraph', 'heading', 'list']),
  text: z.string().max(3000),
  items: z.array(z.string().max(400)).optional(),
});
export type BlogBlock = z.infer<typeof BlogBlockSchema>;

export const BlogPostSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1).max(120),
  title: z.string().min(1).max(160),
  excerpt: z.string().min(1).max(360),
  category: z.string().min(1).max(60),
  authorName: z.string().min(1).max(80),
  readTimeMinutes: z.number().int().min(1).max(60),
  featuredImageId: z.string().min(1),
  heroImageId: z.string().min(1).optional(),
  blocks: z.array(BlogBlockSchema).min(1).max(40),
  published: z.boolean(),
  publishedAt: z.string(),
  updatedAt: z.string(),
  seoTitle: z.string().max(160),
  seoDescription: z.string().max(320),
  revision: z.number().int().nonnegative(),
});
export type BlogPost = z.infer<typeof BlogPostSchema>;

export const PageContentSchema = z.object({
  schemaVersion: z.literal(1),
  revision: z.number().int().nonnegative(),
  home: z.object({
    heroEyebrow: z.string().min(1).max(120),
    heroHeadline: z.string().min(1).max(160),
    heroSubheadline: z.string().min(1).max(420),
    heroPrimaryCtaLabel: z.string().min(1).max(50),
    heroSecondaryCtaLabel: z.string().min(1).max(50),
    heroImageId: z.string().min(1),
    introEyebrow: z.string().min(1).max(100),
    introHeading: z.string().min(1).max(160),
    introBody: z.string().min(1).max(1200),
    ctaBannerHeading: z.string().min(1).max(160),
    ctaBannerBody: z.string().min(1).max(420),
    showTestimonialsSection: z.boolean(),
    showCateringSection: z.boolean(),
  }),
  about: z.object({
    headline: z.string().min(1).max(160),
    lead: z.string().min(1).max(420),
    storyParagraphs: z.array(z.string().max(1200)).min(1).max(10),
    hospitalityNote: z.string().max(600),
  }),
  catering: z.object({
    enabled: z.boolean(),
    headline: z.string().max(160),
    description: z.string().max(1000),
    notes: z.array(z.string().max(240)).max(8),
  }),
  legal: z.object({
    privacyPolicyParagraphs: z.array(z.string().max(1200)).min(1).max(15),
    termsParagraphs: z.array(z.string().max(1200)).min(1).max(15),
  }),
  images: PageImagesSchema,
  updatedAt: z.string(),
});
export type PageContent = z.infer<typeof PageContentSchema>;

export const RedirectRuleSchema = z.object({
  id: z.string().min(1),
  fromPath: z.string().min(1).max(200),
  toPath: z.string().min(1).max(200),
  statusCode: z.literal(301),
  enabled: z.boolean(),
  createdAt: z.string(),
});
export type RedirectRule = z.infer<typeof RedirectRuleSchema>;

export const PageSeoOverrideSchema = z.object({
  path: z.string().min(1).max(160),
  title: z.string().min(1).max(160),
  description: z.string().min(1).max(320),
  noindex: z.boolean(),
});
export type PageSeoOverride = z.infer<typeof PageSeoOverrideSchema>;

export const SeoSettingsSchema = z.object({
  schemaVersion: z.literal(1),
  revision: z.number().int().nonnegative(),
  siteUrl: z.string().min(1).max(200),
  defaultTitle: z.string().min(1).max(160),
  defaultDescription: z.string().min(1).max(320),
  pages: z.array(PageSeoOverrideSchema),
  redirects: z.array(RedirectRuleSchema),
  updatedAt: z.string(),
});
export type SeoSettings = z.infer<typeof SeoSettingsSchema>;

/**
 * Accepts common Indian contact-number formats (spaces, dashes, brackets,
 * optional +91) while requiring 7–15 actual digits, so keyboard mash like
 * "+++++++" cannot slip through. Keep in sync with EnquiryForm's client check.
 */
export const MOBILE_PATTERN =
  /^(?=(?:[^0-9]*[0-9]){7,15}[^0-9]*$)[+]?[0-9][0-9+\-\s()]{6,19}$/;

export const EnquiryCreateInputSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  mobile: z
    .string()
    .trim()
    .regex(MOBILE_PATTERN, 'Please enter a valid contact number'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .or(z.literal(''))
    .optional()
    .default(''),
  eventType: z.string().trim().min(1, 'Please choose an event type').max(80),
  preferredDate: z.string().trim().max(40).optional().default(''),
  guestCount: z.string().trim().max(40).optional().default(''),
  venuePreference: z.string().trim().max(80).optional().default(''),
  cateringPreference: z.string().trim().max(80).optional().default(''),
  message: z.string().trim().max(1500).optional().default(''),
  consentAccepted: z.literal(true, {
    error: 'Please acknowledge the enquiry privacy notice',
  }),
  website: z.string().max(100).optional().default(''), // Honeypot field
  clientSubmissionId: z.string().max(80).optional().default(''),
});
export type EnquiryCreateInput = z.infer<typeof EnquiryCreateInputSchema>;

export const EnquiryRecordSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(100),
  mobile: z.string().min(7).max(24),
  email: z.string().max(120),
  eventType: z.string().min(1).max(80),
  preferredDate: z.string().max(40),
  guestCount: z.string().max(40),
  venuePreference: z.string().max(80),
  cateringPreference: z.string().max(80),
  message: z.string().max(1500),
  consentAccepted: z.boolean(),
  status: EnquiryStatusSchema,
  internalNotes: z.string().max(2000),
  clientSubmissionId: z.string().max(80),
  createdAt: z.string(),
  updatedAt: z.string(),
  revision: z.number().int().nonnegative(),
});
export type EnquiryRecord = z.infer<typeof EnquiryRecordSchema>;

export const AuditEventSchema = z.object({
  id: z.string().min(1),
  timestamp: z.string(),
  actor: z.string().min(1).max(80),
  action: z.string().min(1).max(80),
  resourceType: z.string().min(1).max(60),
  resourceId: z.string().max(120),
  result: z.enum(['success', 'failure']),
  summary: z.string().max(240),
});
export type AuditEvent = z.infer<typeof AuditEventSchema>;

export interface PublicSiteBootstrap {
  business: BusinessSettings;
  contact: ContactSettings;
  pages: PageContent;
  spaces: VenueSpace[];
  events: EventOffering[];
  media: MediaItem[];
  facilities: FacilityItem[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
  blogs: BlogPost[];
  seo: {
    siteUrl: string;
    defaultTitle: string;
    defaultDescription: string;
    pages: PageSeoOverride[];
  };
}
