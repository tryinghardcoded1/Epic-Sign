import type { PrintOrderLine, QuoteContactFields, QuoteDraft, QuoteProjectFields } from '../types/site';
import { VALID_INDUSTRY_SLUGS, VALID_PRODUCT_SLUGS, VALID_SERVICE_SLUGS } from '../data/routes';

export const QUOTE_DRAFT_STORAGE_KEY = 'epic_signs_quote_draft_v2';
export const PRINT_ORDER_STORAGE_KEY = 'epic_signs_print_order_v2';
export const DRAFT_VERSION = 2;

export function createEmptyProjectFields(): QuoteProjectFields {
  return {
    description: '',
    location: '',
    width: '',
    height: '',
    unit: 'ft',
    quantity: '',
    targetDate: '',
    designHelp: 'Unsure / discuss options',
    installationNeed: 'Unsure / discuss options',
    frontage: '',
    existingStructure: 'Unsure',
    illumination: 'Unsure',
    paneCount: '',
    glassDimensions: '',
    privacyGoal: 'Unsure',
    windowCoverage: 'Unsure',
    vehicleCount: '1',
    vehicleYear: '',
    vehicleMake: '',
    vehicleModel: '',
    vehicleCoverage: 'Unsure',
    handoffPreference: 'Undecided',
    artworkReadiness: 'Unsure',
    interiorRoom: '',
    interiorSurface: '',
    mountingNeeds: 'Unsure',
  };
}

export function createEmptyContactFields(): QuoteContactFields {
  return {
    name: '',
    businessName: '',
    email: '',
    phone: '',
    preferredMethod: 'Email or phone',
    notes: '',
  };
}

export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `idemp_${crypto.randomUUID()}`;
  }
  return `idemp_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
}

export function createEmptyQuoteDraft(context?: {
  service?: string;
  product?: string;
  industry?: string;
  sourcePath?: string;
}): QuoteDraft {
  return {
    version: DRAFT_VERSION,
    service: context?.service || '',
    product: context?.product || '',
    industry: context?.industry || '',
    sourcePath: context?.sourcePath || '/quote',
    project: createEmptyProjectFields(),
    contact: createEmptyContactFields(),
    printItems: [],
    attachmentNamesNeedingReattach: [],
    idempotencyKey: createIdempotencyKey(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Parses and allowlists query parameters on /quote against authoritative site catalogs.
 */
export function parseQuoteQueryContext(search: string): {
  service: string;
  product: string;
  industry: string;
  hasAnyContext: boolean;
} {
  const params = new URLSearchParams(search);
  const rawService = (params.get('service') || '').trim();
  const rawProduct = (params.get('product') || '').trim();
  const rawIndustry = (params.get('industry') || '').trim();

  const service =
    rawService === 'not-sure' || (VALID_SERVICE_SLUGS as readonly string[]).includes(rawService)
      ? rawService
      : '';
  const product = (VALID_PRODUCT_SLUGS as readonly string[]).includes(rawProduct)
    ? rawProduct
    : '';
  const industry = (VALID_INDUSTRY_SLUGS as readonly string[]).includes(rawIndustry)
    ? rawIndustry
    : '';

  return {
    service,
    product,
    industry,
    hasAnyContext: Boolean(service || product || industry),
  };
}

export function loadPrintOrder(): PrintOrderLine[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(PRINT_ORDER_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePrintOrder(items: PrintOrderLine[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PRINT_ORDER_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function clearPrintOrder(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PRINT_ORDER_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadQuoteDraft(): QuoteDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(QUOTE_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuoteDraft>;
    if (parsed.version !== DRAFT_VERSION) return null;
    return {
      version: DRAFT_VERSION,
      service: typeof parsed.service === 'string' ? parsed.service : '',
      product: typeof parsed.product === 'string' ? parsed.product : '',
      industry: typeof parsed.industry === 'string' ? parsed.industry : '',
      sourcePath: typeof parsed.sourcePath === 'string' ? parsed.sourcePath : '/quote',
      project: { ...createEmptyProjectFields(), ...(parsed.project || {}) },
      contact: { ...createEmptyContactFields(), ...(parsed.contact || {}) },
      printItems: Array.isArray(parsed.printItems) ? parsed.printItems : [],
      attachmentNamesNeedingReattach: Array.isArray(parsed.attachmentNamesNeedingReattach)
        ? parsed.attachmentNamesNeedingReattach.filter((n) => typeof n === 'string')
        : [],
      idempotencyKey:
        typeof parsed.idempotencyKey === 'string' && parsed.idempotencyKey.length >= 8
          ? parsed.idempotencyKey
          : createIdempotencyKey(),
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveQuoteDraft(draft: QuoteDraft): void {
  if (typeof window === 'undefined') return;
  try {
    // Never persist file bytes or tokens in browser draft storage
    const safeDraft: QuoteDraft = {
      ...draft,
      version: DRAFT_VERSION,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(QUOTE_DRAFT_STORAGE_KEY, JSON.stringify(safeDraft));
  } catch {
    // ignore
  }
}

export function clearQuoteDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(QUOTE_DRAFT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasSubstantiveDraftContent(draft: QuoteDraft | null): boolean {
  if (!draft) return false;
  return Boolean(
    draft.service ||
      draft.product ||
      draft.industry ||
      draft.project.description.trim() ||
      draft.project.location.trim() ||
      draft.contact.name.trim() ||
      draft.contact.email.trim() ||
      draft.contact.phone.trim() ||
      draft.printItems.length > 0,
  );
}

/**
 * Validates step 2 & step 3 quote inputs strictly without requiring unknown sizes/dates/artwork.
 */
export function validateQuoteStep(
  step: 1 | 2 | 3,
  draft: QuoteDraft,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (step === 1) {
    if (!draft.service) {
      errors.service = 'Choose a service or select Help me choose to continue.';
    }
  } else if (step === 2) {
    if (!draft.project.description.trim() || draft.project.description.trim().length < 5) {
      errors.description = 'Share a short description of what you want to create (at least 5 characters).';
    }
    if (draft.project.width.trim()) {
      const w = Number(draft.project.width);
      if (!Number.isFinite(w) || w <= 0) {
        errors.width = 'Approximate width must be a positive number, or leave blank if unknown.';
      }
    }
    if (draft.project.height.trim()) {
      const h = Number(draft.project.height);
      if (!Number.isFinite(h) || h <= 0) {
        errors.height = 'Approximate height must be a positive number, or leave blank if unknown.';
      }
    }
  } else if (step === 3) {
    if (!draft.contact.name.trim()) {
      errors.name = 'Enter your name so we know who to reach.';
    }
    const hasEmail = Boolean(draft.contact.email.trim());
    const hasPhone = Boolean(draft.contact.phone.trim());
    if (!hasEmail && !hasPhone) {
      errors.email = 'Provide at least one contact method: an email address or a phone number.';
    } else {
      if (hasEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contact.email.trim())) {
        errors.email = 'Enter a valid email address.';
      }
      if (hasPhone && draft.contact.phone.replace(/\D/g, '').length < 7) {
        errors.phone = 'Enter a valid phone number with at least 7 digits.';
      }
    }
  }
  return errors;
}

/**
 * Strips irrelevant conditional service answers before review & submission.
 */
export function filterRelevantProjectFields(
  service: string,
  project: QuoteProjectFields,
): Partial<QuoteProjectFields> {
  const base: Partial<QuoteProjectFields> = {
    description: project.description.trim(),
    location: project.location.trim(),
    width: project.width.trim(),
    height: project.height.trim(),
    unit: project.unit,
    quantity: project.quantity.trim(),
    targetDate: project.targetDate,
    designHelp: project.designHelp,
    installationNeed: project.installationNeed,
  };

  if (service === 'storefront-signs' || service === 'channel-letters' || service === 'awnings') {
    base.frontage = project.frontage.trim();
    base.existingStructure = project.existingStructure;
    if (service !== 'awnings') base.illumination = project.illumination;
  } else if (service === 'window-graphics') {
    base.paneCount = project.paneCount.trim();
    base.glassDimensions = project.glassDimensions.trim();
    base.privacyGoal = project.privacyGoal;
    base.windowCoverage = project.windowCoverage;
  } else if (service === 'vehicle-wraps') {
    base.vehicleCount = project.vehicleCount.trim();
    base.vehicleYear = project.vehicleYear.trim();
    base.vehicleMake = project.vehicleMake.trim();
    base.vehicleModel = project.vehicleModel.trim();
    base.vehicleCoverage = project.vehicleCoverage;
  } else if (service === 'large-format-printing') {
    base.handoffPreference = project.handoffPreference;
    base.artworkReadiness = project.artworkReadiness;
  } else if (service === 'interior-signage') {
    base.interiorRoom = project.interiorRoom.trim();
    base.interiorSurface = project.interiorSurface.trim();
    base.mountingNeeds = project.mountingNeeds;
  }

  return base;
}

export const SERVICE_LABELS: Record<string, string> = {
  'storefront-signs': 'Storefront signs',
  'channel-letters': 'Channel letters',
  awnings: 'Awnings',
  'window-graphics': 'Window graphics',
  'vehicle-wraps': 'Vehicle wraps',
  'large-format-printing': 'Large-format printing',
  'interior-signage': 'Interior signage',
  'custom-signs-graphics': 'Custom signs & graphics',
  'not-sure': 'Help me choose',
};

export const PRODUCT_LABELS: Record<string, string> = {
  'light-box-signs': 'Light box signs',
  'blade-signs': 'Blade signs',
  'awning-recovery': 'Awning recovery',
  'frosted-window-film': 'Frosted window film',
  'truck-lettering': 'Truck & van lettering',
};

export const INDUSTRY_LABELS: Record<string, string> = {
  'delis-grocery-stores': 'Delis & grocery stores',
  'restaurants-cafes': 'Restaurants & cafés',
  'beauty-salons': 'Beauty salons & barbershops',
  'contractors-service-businesses': 'Contractors & service businesses',
  'churches-community-spaces': 'Churches & community spaces',
  'medical-professional-offices': 'Medical & professional offices',
};
