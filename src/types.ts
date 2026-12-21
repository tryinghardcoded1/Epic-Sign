export type PageId =
  | 'home'
  | 'services'
  | 'industries'
  | 'locations'
  | 'portfolio'
  | 'print-shop'
  | 'quote';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ServiceItem {
  id: string;
  slug: string;
  number: string;
  title: string;
  shortTitle: string;
  category: 'Exterior' | 'Graphics & Fleet' | 'Interior' | 'Support';
  tagline: string;
  heroSummary: string;
  image?: string;
  imageAlt?: string;
  leadTime: string;
  startingRange: string;
  permitNote: string;
  materials: string[];
  idealFor: string[];
  overviewParagraphs: string[];
  specs: { label: string; value: string }[];
  processSteps: { title: string; detail: string }[];
  faqs: FaqItem[];
}

export interface IndustryItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image?: string;
  imageAlt?: string;
  recommendedSigns: string[];
  complianceFocus: string;
  overviewParagraphs: string[];
  packageTiers: { name: string; scope: string; idealFor: string }[];
  faqs: FaqItem[];
}

export interface LocationItem {
  id: string;
  slug: string;
  region: 'NYC Boroughs' | 'Long Island' | 'New Jersey';
  name: string;
  shortLabel: string;
  summary: string;
  neighborhoods: string[];
  permitAuthority: string;
  permitNotes: string;
  turnaround: string;
  popularServices: string[];
  overviewParagraphs: string[];
  faqs: FaqItem[];
}

export interface PortfolioItem {
  id: string;
  title: string;
  clientLabel: string;
  serviceId: string;
  serviceLabel: string;
  region: 'NYC' | 'Long Island' | 'Central NJ' | 'North NJ';
  city: string;
  year: string;
  image?: string;
  imageAlt?: string;
  materials: string;
  scope: string;
  summary: string;
  isCustom?: boolean;
}

export type PrintProductKind =
  | 'vinyl-banner'
  | 'mesh-banner'
  | 'coroplast'
  | 'retractable-banner'
  | 'signicade'
  | 'vehicle-magnets';

export interface PrintOption {
  id: string;
  label: string;
  description?: string;
  priceDelta?: number;
  basePrice?: number;
}

export interface PrintProduct {
  id: string;
  sku: string;
  kind: PrintProductKind;
  name: string;
  category: 'Banners' | 'Yard & Sidewalk' | 'Trade Show' | 'Fleet & Magnetic';
  shortDesc: string;
  longDesc: string;
  turnaround: string;
  materialSpec: string;
  sizes: { id: string; label: string; widthIn: number; heightIn: number; basePrice: number }[];
  finishes: { id: string; label: string; priceDelta: number }[];
  sidesOptions?: { id: string; label: string; multiplier: number }[];
  addonOptions?: { id: string; label: string; priceDelta: number }[];
  bulkTiers: { minQty: number; discountPct: number }[];
  faqs: FaqItem[];
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  kind: PrintProductKind;
  sizeId: string;
  sizeLabel: string;
  finishId: string;
  finishLabel: string;
  sidesId?: string;
  sidesLabel?: string;
  addonId?: string;
  addonLabel?: string;
  quantity: number;
  unitPrice: number;
  discountPct: number;
  lineTotal: number;
  artworkNote: string;
  artworkFileName?: string;
}

export interface QuoteSubmission {
  referenceId: string;
  createdAt: string;
  services: string[];
  location: string;
  neighborhood: string;
  widthFt: string;
  heightFt: string;
  illuminated: 'yes' | 'no' | 'unsure';
  permitHelp: 'yes' | 'no' | 'unsure';
  timeline: string;
  budget: string;
  notes: string;
  attachmentName?: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
}

export interface PrintOrderReceipt {
  orderId: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  fulfillment: 'pickup' | 'delivery';
  customerName: string;
  businessName: string;
  email: string;
  phone: string;
  deliveryAddress: string;
}
