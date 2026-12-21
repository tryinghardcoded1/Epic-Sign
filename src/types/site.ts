export interface FaqPair {
  question: string;
  answer: string;
}

export interface LinkItem {
  label: string;
  href: string;
}

export interface ImageRef {
  src: string;
  alt: string;
  caption?: string;
}

export interface NumberedOption {
  number: string;
  title: string;
  description: string;
  href?: string;
  ctaLabel?: string;
}

export interface MaterialRow {
  material: string;
  suits: string;
  review: string;
}

export interface ServiceRecord {
  slug: string;
  path: string;
  title: string;
  name: string;
  shortDesc: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  heroImage: ImageRef;
  heroImageCaption: string;
  printShopCallout?: { text: string; linkLabel: string; href: string };
  overviewTitle: string;
  overviewParagraphs: string[];
  optionsTitle: string;
  options: NumberedOption[];
  tableCaption: string;
  materials: MaterialRow[];
  designTitle: string;
  designParagraphs: string[];
  directions: Array<{ title: string; description: string }>;
  process: Array<{ number: string; title: string; description: string }>;
  whatToSend: string[];
  priceFactors: string[];
  faqTitle: string;
  faqs: FaqPair[];
  relatedProjects: Array<{ projectId: string; label: string; subtitle: string; image: ImageRef }>;
  guideCard: { title: string; description: string; href: string };
  relatedServices: LinkItem[];
  productLinks: LinkItem[];
}

export interface ProductRecord {
  slug: string;
  path: string;
  title: string;
  name: string;
  shortDesc: string;
  categoryLabel: string;
  heroTitle: string;
  heroLead: string;
  heroImage: ImageRef;
  heroImageCaption: string;
  overviewParagraphs: string[];
  optionsTitle: string;
  options: Array<{ title: string; description: string }>;
  designParagraphs: string[];
  planningBlocks: Array<{ title: string; description: string }>;
  whatToSend: string[];
  faqTitle: string;
  faqs: FaqPair[];
  parentService: { name: string; href: string; description: string };
  siblingProduct?: LinkItem;
  industryLinks: LinkItem[];
  relatedProjects?: Array<{ projectId: string; label: string; subtitle: string; image: ImageRef }>;
}

export interface IndustryRecord {
  slug: string;
  path: string;
  title: string;
  name: string;
  shortDesc: string;
  cardImage: ImageRef;
  cardBadge: string;
  heroTitle: string;
  heroLead: string;
  heroImage: ImageRef;
  heroImageCaption: string;
  overviewParagraphs: string[];
  packageItems: Array<{
    number: string;
    title: string;
    description: string;
    exploreLabel: string;
    exploreHref: string;
    quoteHref: string;
  }>;
  planningPoints: Array<{ title: string; description: string }>;
  whatToCollect: string[];
  faqs: FaqPair[];
  caseStudies?: Array<{ title: string; summary: string; href: string; image: ImageRef }>;
  relatedPortfolio?: Array<{ projectId: string; label: string; subtitle: string; image: ImageRef }>;
  productLinks: LinkItem[];
}

export interface ServiceAreaRecord {
  slug: string;
  path: string;
  title: string;
  name: string;
  subtitle: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  cardCopy: string;
  introParagraphs: string[];
  cards: Array<{ title: string; description: string; href: string }>;
  sections: Array<{ title: string; paragraphs: string[] }>;
  briefChecklist: string[];
  faqs: FaqPair[];
  otherAreas: LinkItem[];
}

export interface CaseStudyRecord {
  slug: string;
  path: string;
  title: string;
  name: string;
  industryLabel: string;
  eyebrow: string;
  heroTitle: string;
  heroLead: string;
  addressNote?: string;
  creditNote: string;
  image: ImageRef;
  summary: string;
  details: Array<{ title: string; description: string }>;
  services: LinkItem[];
  quoteHref: string;
  industryHref: string;
  narrative: Array<{ title: string; paragraphs: string[] }>;
  takeaways: string[];
  otherSlugs: string[];
}

export interface GuideRecord {
  slug: string;
  path: string;
  title: string;
  categoryLabel: string;
  readTime: string;
  shortTitle: string;
  summary: string;
  quoteHref: string;
  serviceLink: LinkItem;
  introParagraphs: string[];
  sections: Array<{
    id: string;
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  checklist: string[];
  otherSlugs: string[];
}

export type ImageTypeFilter = 'All image types' | 'Project photos' | 'Artwork & concepts';

export interface PortfolioView {
  src: string;
  alt: string;
  label: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  categorySlug: string;
  categoryLabel: string;
  badge: string;
  filterType: Exclude<ImageTypeFilter, 'All image types'>;
  thumb: string;
  thumbAlt: string;
  views: PortfolioView[];
  description: string;
  tags: string[];
  caseStudyHref?: string;
}

export type PrintUnit = 'ft' | 'in';

export interface PrintSelectField {
  key: string;
  label: string;
  options: string[];
  defaultValue: string;
}

export interface PrintProductDefinition {
  id: string;
  name: string;
  kicker: string;
  shortDesc: string;
  illustrationAlt: string;
  unit: PrintUnit;
  allowsCustomSize: boolean;
  sizeOptions: string[];
  defaultSize: string;
  selectFields: PrintSelectField[];
  note: string;
  quantityHint?: string;
}

export interface PrintOrderLine {
  id: string;
  productId: string;
  productName: string;
  sizeMode: 'preset' | 'custom';
  presetSize: string;
  width?: number;
  height?: number;
  unit: PrintUnit;
  options: Record<string, string>;
  quantity: number;
  notes: string;
}

export interface QuoteAttachmentMeta {
  id: string;
  name: string;
  type: string;
  size: number;
}

export interface QuoteProjectFields {
  description: string;
  location: string;
  width: string;
  height: string;
  unit: string;
  quantity: string;
  targetDate: string;
  designHelp: string;
  installationNeed: string;
  // Storefront / channel letters / awnings
  frontage: string;
  existingStructure: string;
  illumination: string;
  // Window graphics
  paneCount: string;
  glassDimensions: string;
  privacyGoal: string;
  windowCoverage: string;
  // Vehicle wraps
  vehicleCount: string;
  vehicleYear: string;
  vehicleMake: string;
  vehicleModel: string;
  vehicleCoverage: string;
  // Large-format printing
  handoffPreference: string;
  artworkReadiness: string;
  // Interior signage
  interiorRoom: string;
  interiorSurface: string;
  mountingNeeds: string;
}

export interface QuoteContactFields {
  name: string;
  businessName: string;
  email: string;
  phone: string;
  preferredMethod: string;
  notes: string;
}

export interface QuoteDraft {
  version: number;
  service: string;
  product: string;
  industry: string;
  sourcePath: string;
  project: QuoteProjectFields;
  contact: QuoteContactFields;
  printItems: PrintOrderLine[];
  attachmentNamesNeedingReattach: string[];
  idempotencyKey: string;
  updatedAt: string;
}

export type RequestStatus = 'New' | 'Reviewing' | 'Quoted' | 'Closed';

export interface StoredAttachment {
  id: string;
  requestId: string;
  objectKey: string;
  displayName: string;
  verifiedMime: string;
  byteCount: number;
  processingStatus: 'stored' | 'rejected';
  createdAt: string;
}

export interface AdminEvent {
  id: string;
  requestId: string;
  administratorId: string;
  action: string;
  note?: string;
  createdAt: string;
}

export interface StoredQuoteRequest {
  id: string;
  reference: string;
  idempotencyKey: string;
  status: RequestStatus;
  service: string;
  product: string;
  industry: string;
  sourcePath: string;
  projectFields: Partial<QuoteProjectFields>;
  contactFields: QuoteContactFields;
  printItems: PrintOrderLine[];
  attachments: StoredAttachment[];
  adminEvents: AdminEvent[];
  createdAt: string;
  updatedAt: string;
}
