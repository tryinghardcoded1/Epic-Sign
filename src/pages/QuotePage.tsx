import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
  Paperclip,
  Trash2,
  Upload,
} from 'lucide-react';
import type { PrintOrderLine, QuoteDraft } from '../types/site';
import {
  INDUSTRY_LABELS,
  PRODUCT_LABELS,
  SERVICE_LABELS,
  clearPrintOrder,
  clearQuoteDraft,
  createEmptyQuoteDraft,
  createIdempotencyKey,
  filterRelevantProjectFields,
  hasSubstantiveDraftContent,
  loadPrintOrder,
  loadQuoteDraft,
  parseQuoteQueryContext,
  savePrintOrder,
  saveQuoteDraft,
  validateQuoteStep,
} from '../utils/quoteDraft';
import { formatPrintLineSize } from '../utils/printShop';
import { getPrintProductById } from '../data/printShopData';
import { SiteLink, useRouter } from '../components/RouterContext';

interface RuntimeConfig {
  maxAttachments: number;
  maxAttachmentMb: number;
  maxAttachmentBytes: number;
  allowedFormats: string[];
  notificationsEnabled: boolean;
}

const DEFAULT_CONFIG: RuntimeConfig = {
  maxAttachments: 3,
  maxAttachmentMb: 10,
  maxAttachmentBytes: 10 * 1024 * 1024,
  allowedFormats: ['JPG', 'JPEG', 'PNG', 'WebP', 'PDF'],
  notificationsEnabled: false,
};

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.pdf'];

const SERVICE_CHOICES = [
  {
    value: 'storefront-signs',
    label: 'Storefront signs',
    description: 'Flat panels, light boxes, blade signs, and coordinated shop fronts.',
  },
  {
    value: 'channel-letters',
    label: 'Channel letters',
    description: 'Front-lit, halo-lit, combination, and non-illuminated dimensional letters.',
  },
  {
    value: 'awnings',
    label: 'Awnings',
    description: 'New commercial awnings and graphic cover recovery.',
  },
  {
    value: 'window-graphics',
    label: 'Window graphics',
    description: 'Full-color prints, perforated film, frosted privacy film, and cut vinyl.',
  },
  {
    value: 'vehicle-wraps',
    label: 'Vehicle wraps',
    description: 'Full wraps, partial wraps, truck lettering, and commercial fleets.',
  },
  {
    value: 'large-format-printing',
    label: 'Large-format printing',
    description: 'Banners, rigid panels, retractable stands, menus, and Print Shop orders.',
  },
  {
    value: 'interior-signage',
    label: 'Interior signage',
    description: 'Reception logos, wall graphics, directories, and room identification.',
  },
  {
    value: 'custom-signs-graphics',
    label: 'Custom signs & graphics',
    description: 'Plaques, CNC & laser cut pieces, event displays, and specialty projects.',
  },
  {
    value: 'not-sure',
    label: 'Help me choose',
    description: 'Share what you are planning and we will help identify the right format.',
  },
];

const STEPS = [
  { number: 1 as const, label: 'Choose a service' },
  { number: 2 as const, label: 'Project details' },
  { number: 3 as const, label: 'Your contact' },
  { number: 4 as const, label: 'Review & send' },
];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function QuotePage() {
  const { search } = useRouter();
  const [config, setConfig] = useState<RuntimeConfig>(DEFAULT_CONFIG);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<QuoteDraft>(() => {
    const query = parseQuoteQueryContext(search);
    const saved = loadQuoteDraft();
    const printItems = loadPrintOrder();

    if (saved) {
      const incomingConflict =
        hasSubstantiveDraftContent(saved) &&
        ((query.service && saved.service && query.service !== saved.service) ||
          (query.product && saved.product && query.product !== saved.product) ||
          (query.industry && saved.industry && query.industry !== saved.industry));
      if (!incomingConflict) {
        return {
          ...saved,
          service: saved.service || query.service,
          product: query.product || saved.product,
          industry: query.industry || saved.industry,
          printItems: printItems.length > 0 ? printItems : saved.printItems,
        };
      }
      return saved;
    }

    const fresh = createEmptyQuoteDraft({
      service: query.service,
      product: query.product,
      industry: query.industry,
      sourcePath: `/quote${search}`,
    });
    fresh.printItems = printItems;
    if (!fresh.service && printItems.length > 0) {
      fresh.service = 'large-format-printing';
    }
    return fresh;
  });

  const [conflictPrompt, setConflictPrompt] = useState<{
    incomingService: string;
    incomingProduct: string;
    incomingIndustry: string;
  } | null>(() => {
    const query = parseQuoteQueryContext(search);
    const saved = loadQuoteDraft();
    if (
      saved &&
      hasSubstantiveDraftContent(saved) &&
      ((query.service && saved.service && query.service !== saved.service) ||
        (query.product && saved.product && query.product !== saved.product) ||
        (query.industry && saved.industry && query.industry !== saved.industry))
    ) {
      return {
        incomingService: query.service,
        incomingProduct: query.product,
        incomingIndustry: query.industry,
      };
    }
    return null;
  });

  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [confirmation, setConfirmation] = useState<{
    reference: string;
    duplicate: boolean;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    let active = true;
    fetch('/api/config')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && typeof data.maxAttachments === 'number') {
          setConfig(data);
        }
      })
      .catch(() => {
        // Keep safe defaults
      });
    return () => {
      active = false;
    };
  }, []);

  // Save draft continuously (never storing file bytes)
  useEffect(() => {
    if (confirmation) return;
    saveQuoteDraft(draft);
  }, [draft, confirmation]);

  // Synchronize newly added Print Shop items if user returns from /print-shop
  useEffect(() => {
    const query = parseQuoteQueryContext(search);
    if (query.service === 'large-format-printing') {
      const storedOrder = loadPrintOrder();
      if (storedOrder.length > 0) {
        setDraft((prev) => ({ ...prev, printItems: storedOrder }));
      }
    }
  }, [search]);

  // Focus active step heading after transitions
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    stepHeadingRef.current?.focus();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step, confirmation]);

  function handleResolveConflict(choice: 'resume' | 'new') {
    if (!conflictPrompt) return;
    if (choice === 'new') {
      const fresh = createEmptyQuoteDraft({
        service: conflictPrompt.incomingService,
        product: conflictPrompt.incomingProduct,
        industry: conflictPrompt.incomingIndustry,
        sourcePath: `/quote${search}`,
      });
      fresh.printItems = loadPrintOrder();
      setDraft(fresh);
      setFiles([]);
      setFileError('');
      setErrors({});
      setStep(1);
    }
    setConflictPrompt(null);
  }

  function handleStartOver() {
    clearQuoteDraft();
    setDraft(createEmptyQuoteDraft({ sourcePath: '/quote' }));
    setFiles([]);
    setFileError('');
    setErrors({});
    setSubmitError('');
    setConfirmReset(false);
    setConfirmation(null);
    setStep(1);
  }

  function updateProject<K extends keyof QuoteDraft['project']>(
    key: K,
    value: QuoteDraft['project'][K],
  ) {
    setDraft((prev) => ({
      ...prev,
      project: { ...prev.project, [key]: value },
    }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function updateContact<K extends keyof QuoteDraft['contact']>(
    key: K,
    value: QuoteDraft['contact'][K],
  ) {
    setDraft((prev) => ({
      ...prev,
      contact: { ...prev.contact, [key]: value },
    }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleRemovePrintLine(lineId: string) {
    setDraft((prev) => {
      const updated = prev.printItems.filter((item) => item.id !== lineId);
      savePrintOrder(updated);
      return { ...prev, printItems: updated };
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError('');
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    if (files.length + selected.length > config.maxAttachments) {
      setFileError(`You can attach up to ${config.maxAttachments} files total.`);
      e.target.value = '';
      return;
    }

    const accepted: File[] = [];
    for (const file of selected) {
      const lower = file.name.toLowerCase();
      const validExt = ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
      if (!validExt) {
        setFileError(`${file.name} is not a supported format. Use JPG, PNG, WebP, or PDF.`);
        e.target.value = '';
        return;
      }
      if (file.size > config.maxAttachmentBytes) {
        setFileError(`${file.name} exceeds the ${config.maxAttachmentMb} MiB per-file limit.`);
        e.target.value = '';
        return;
      }
      accepted.push(file);
    }

    const nextFiles = [...files, ...accepted];
    setFiles(nextFiles);
    setDraft((prev) => ({
      ...prev,
      attachmentNamesNeedingReattach: nextFiles.map((f) => f.name),
    }));
    e.target.value = '';
  }

  function handleRemoveFile(index: number) {
    setFiles((prev) => {
      const next = prev.filter((_, i) => i !== index);
      setDraft((d) => ({
        ...d,
        attachmentNamesNeedingReattach: next.map((f) => f.name),
      }));
      return next;
    });
    setFileError('');
  }

  function goToStep(target: 1 | 2 | 3 | 4) {
    setErrors({});
    setSubmitError('');
    setStep(target);
  }

  function handleNextFromStep(current: 1 | 2 | 3) {
    const stepErrors = validateQuoteStep(current, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      const firstKey = Object.keys(stepErrors)[0];
      requestAnimationFrame(() => {
        const el = document.getElementById(`quote-field-${firstKey}`);
        el?.focus();
      });
      return;
    }
    setErrors({});
    setStep((current + 1) as 2 | 3 | 4);
  }

  async function handleSubmitQuote() {
    if (submitting) return;
    setSubmitError('');

    // Re-validate steps before sending
    const s1 = validateQuoteStep(1, draft);
    const s2 = validateQuoteStep(2, draft);
    const s3 = validateQuoteStep(3, draft);
    if (Object.keys(s1).length > 0) {
      setErrors(s1);
      setStep(1);
      return;
    }
    if (Object.keys(s2).length > 0) {
      setErrors(s2);
      setStep(2);
      return;
    }
    if (Object.keys(s3).length > 0) {
      setErrors(s3);
      setStep(3);
      return;
    }

    setSubmitting(true);
    try {
      const relevantProject = filterRelevantProjectFields(draft.service, draft.project);
      const payloadObj = {
        idempotencyKey: draft.idempotencyKey || createIdempotencyKey(),
        service: draft.service,
        product: draft.product,
        industry: draft.industry,
        sourcePath: draft.sourcePath || '/quote',
        project: relevantProject,
        contact: draft.contact,
        printItems: draft.service === 'large-format-printing' ? draft.printItems : [],
      };

      let response: Response;
      if (files.length > 0) {
        const formData = new FormData();
        formData.append('payload', JSON.stringify(payloadObj));
        for (const f of files) {
          formData.append('files', f, f.name);
        }
        response = await fetch('/api/quotes', {
          method: 'POST',
          body: formData,
        });
      } else {
        response = await fetch('/api/quotes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payloadObj),
        });
      }

      const data = (await response.json().catch(() => ({}))) as {
        reference?: string;
        duplicate?: boolean;
        error?: string;
      };

      if (!response.ok || !data.reference) {
        setSubmitError(
          data.error ||
            'Your request could not be saved. Your details are still here—please try again.',
        );
        return;
      }

      // Clear draft & submitted Print Shop items ONLY after confirmed durable server success
      clearQuoteDraft();
      if (draft.service === 'large-format-printing') {
        clearPrintOrder();
      }
      setFiles([]);
      setConfirmation({
        reference: data.reference,
        duplicate: Boolean(data.duplicate),
      });
    } catch {
      setSubmitError(
        'Connection interrupted before confirmation. Your details are preserved—select Send quote request to retry safely.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const relevantReviewFields = filterRelevantProjectFields(draft.service, draft.project);

  return (
    <main id="main" tabIndex={-1} className="outline-none bg-[#EEF5F9] min-h-[70vh] py-12 lg:py-16">
      <div className="epic-container">
        <div className="motion-reveal mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              START A PROJECT
            </p>
            <h1 className="text-[36px] md:text-[44px] font-extrabold leading-[1.04] tracking-[-0.04em] text-[#071D3D]">
              Request a quote
            </h1>
          </div>
          {!confirmation && hasSubstantiveDraftContent(draft) && (
            <div className="text-right">
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-[13px] font-bold text-[#52677B] hover:text-[#991B1B] underline cursor-pointer"
                >
                  Start over
                </button>
              ) : (
                <div className="inline-flex items-center gap-3 bg-white border border-[#DCE5EE] px-3 py-1.5 rounded-[4px]">
                  <span className="text-[12px] font-bold text-[#071D3D]">Clear saved draft?</span>
                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="text-[12px] font-bold text-[#991B1B] hover:underline cursor-pointer"
                  >
                    Yes, clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[12px] font-bold text-[#52677B] hover:text-[#071D3D] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Conflict resolution banner when incoming query differs from saved draft */}
        {conflictPrompt && !confirmation && (
          <div
            role="region"
            aria-label="Existing draft notice"
            className="mb-8 bg-white border border-[#0C65B5] border-l-4 p-5 rounded-[4px] flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div>
              <h2 className="text-[15px] font-bold text-[#071D3D] mb-1">
                You already have a saved quote draft in progress.
              </h2>
              <p className="text-[13px] text-[#52677B]">
                Your saved draft is for{' '}
                <strong className="text-[#071D3D]">
                  {SERVICE_LABELS[draft.service] || 'an earlier selection'}
                </strong>
                . You opened this page for{' '}
                <strong className="text-[#071D3D]">
                  {SERVICE_LABELS[conflictPrompt.incomingService] ||
                    PRODUCT_LABELS[conflictPrompt.incomingProduct] ||
                    INDUSTRY_LABELS[conflictPrompt.incomingIndustry] ||
                    'a different brief'}
                </strong>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => handleResolveConflict('resume')}
                className="h-[40px] px-4 border border-[#CBD5E1] rounded-[4px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] cursor-pointer"
              >
                Resume saved draft
              </button>
              <button
                type="button"
                onClick={() => handleResolveConflict('new')}
                className="h-[40px] px-4 bg-[#0C65B5] hover:bg-[#095294] text-white rounded-[4px] text-[13px] font-bold cursor-pointer"
              >
                Start separate brief
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Screen */}
        {confirmation ? (
          <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-8 md:p-12 max-w-[760px]">
            <div className="w-12 h-12 bg-[#EEF5F9] border border-[#0C65B5] rounded-[4px] flex items-center justify-center text-[#0C65B5] mb-6">
              <Check size={24} aria-hidden="true" />
            </div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              REQUEST SAVED
            </p>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="text-[30px] font-bold text-[#071D3D] tracking-[-0.03em] mb-4 outline-none"
            >
              Quote request received.
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#52677B] mb-6">
              Your project details are saved for review. Keep this reference number for your
              records:
            </p>
            <div className="bg-[#EEF5F9] border border-[#DCE5EE] px-5 py-4 rounded-[4px] inline-block mb-6">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B] mb-1">
                Request reference
              </p>
              <p className="text-[24px] font-extrabold text-[#071D3D] tracking-[0.02em] tabular-nums">
                {confirmation.reference}
              </p>
            </div>
            {confirmation.duplicate && (
              <p className="text-[13px] text-[#0C65B5] font-bold mb-4">
                This submission matched an already-saved request and no duplicate was created.
              </p>
            )}
            <p className="text-[13px] leading-[1.6] text-[#52677B] border-t border-[#DCE5EE] pt-5 mb-8">
              This private preview does not send email notifications or automated replies. No price,
              delivery date, or turnaround time has been quoted yet.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <SiteLink
                href="/"
                className="h-[46px] px-6 bg-[#071D3D] hover:bg-[#0C65B5] text-white text-[13px] font-bold rounded-[5px] inline-flex items-center"
              >
                Return home
              </SiteLink>
              <button
                type="button"
                onClick={handleStartOver}
                className="h-[46px] px-6 border border-[#CBD5E1] bg-white hover:bg-[#EEF5F9] text-[#071D3D] text-[13px] font-bold rounded-[5px] cursor-pointer"
              >
                Start another quote
              </button>
            </div>
          </div>
        ) : (
          /* 4-Step Split Layout: Left Progress Panel + Right Step Content */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Progress Panel */}
            <aside
              aria-label="Quote progress"
              className="lg:col-span-4 bg-[#071D3D] text-white rounded-[4px] p-6 lg:p-8"
            >
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#66B2F5] mb-5">
                FOUR-STEP BRIEF
              </p>
              <ol className="space-y-4">
                {STEPS.map((item) => {
                  const isActive = step === item.number;
                  const isDone = step > item.number;
                  return (
                    <li key={item.number}>
                      <button
                        type="button"
                        disabled={item.number > step}
                        onClick={() => {
                          if (item.number < step) goToStep(item.number);
                        }}
                        aria-current={isActive ? 'step' : undefined}
                        className={`w-full flex items-center gap-3.5 text-left py-2 border-b border-white/10 transition-colors ${
                          item.number <= step ? 'cursor-pointer' : 'cursor-default opacity-60'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-[4px] text-[12px] font-bold inline-flex items-center justify-center shrink-0 ${
                            isActive
                              ? 'bg-[#0C65B5] text-white'
                              : isDone
                                ? 'bg-white text-[#071D3D]'
                                : 'border border-white/30 text-white'
                          }`}
                        >
                          {isDone ? <Check size={14} aria-hidden="true" /> : item.number}
                        </span>
                        <span
                          className={`text-[14px] ${
                            isActive ? 'font-bold text-white' : 'text-[#C6D4E4]'
                          }`}
                        >
                          {item.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              {(draft.service || draft.product || draft.industry) && (
                <div className="mt-7 pt-5 border-t border-white/15 space-y-2 text-[13px]">
                  <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#66B2F5]">
                    Current context
                  </p>
                  {draft.service && (
                    <p className="text-white">
                      Service: <strong>{SERVICE_LABELS[draft.service] || draft.service}</strong>
                    </p>
                  )}
                  {draft.product && (
                    <p className="text-[#C6D4E4]">
                      Product: {PRODUCT_LABELS[draft.product] || draft.product}
                    </p>
                  )}
                  {draft.industry && (
                    <p className="text-[#C6D4E4]">
                      Industry: {INDUSTRY_LABELS[draft.industry] || draft.industry}
                    </p>
                  )}
                </div>
              )}

              <p className="mt-7 pt-5 border-t border-white/15 text-[12px] leading-[1.6] text-[#9BB0C7]">
                Project details are saved for review. Browser drafts never store attached files.
                This private preview does not send email notifications.
              </p>
            </aside>

            {/* Right Active Step Form */}
            <div className="lg:col-span-8 bg-white border border-[#DCE5EE] rounded-[4px] p-6 sm:p-8 lg:p-10">
              <div aria-live="polite" className="sr-only">
                Step {step} of 4: {STEPS[step - 1].label}
              </div>

              {/* STEP 1: CHOOSE A SERVICE */}
              {step === 1 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                    STEP 1 OF 4
                  </p>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-[28px] font-bold text-[#071D3D] tracking-[-0.03em] mb-2 outline-none"
                  >
                    Choose a service
                  </h2>
                  <p className="text-[15px] text-[#52677B] mb-6">
                    Pick the closest starting point. If your project spans multiple formats, choose
                    the primary need or select Help me choose.
                  </p>

                  {(draft.product || draft.industry) && (
                    <div className="mb-5 flex flex-wrap gap-2">
                      {draft.product && (
                        <span className="inline-block border border-[#0C65B5] bg-[#EEF5F9] px-3 py-1 text-[12px] font-bold text-[#071D3D] rounded-[4px]">
                          Product context: {PRODUCT_LABELS[draft.product] || draft.product}
                        </span>
                      )}
                      {draft.industry && (
                        <span className="inline-block border border-[#0C65B5] bg-[#EEF5F9] px-3 py-1 text-[12px] font-bold text-[#071D3D] rounded-[4px]">
                          Industry context: {INDUSTRY_LABELS[draft.industry] || draft.industry}
                        </span>
                      )}
                    </div>
                  )}

                  <fieldset id="quote-field-service" tabIndex={-1} className="outline-none">
                    <legend className="sr-only">Select a sign or graphics service</legend>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {SERVICE_CHOICES.map((choice) => {
                        const selected = draft.service === choice.value;
                        return (
                          <label
                            key={choice.value}
                            className={`flex items-start gap-3 p-4 border rounded-[4px] cursor-pointer transition-colors ${
                              selected
                                ? 'border-[#0C65B5] bg-[#EEF5F9]'
                                : 'border-[#DCE5EE] bg-white hover:border-[#0C65B5]/60'
                            }`}
                          >
                            <input
                              type="radio"
                              name="quote-service"
                              value={choice.value}
                              checked={selected}
                              onChange={() => {
                                setDraft((prev) => ({ ...prev, service: choice.value }));
                                setErrors((prev) => ({ ...prev, service: '' }));
                              }}
                              className="mt-1 accent-[#0C65B5]"
                            />
                            <span>
                              <span className="block text-[15px] font-bold text-[#071D3D] mb-0.5">
                                {choice.label}
                              </span>
                              <span className="block text-[13px] leading-[1.45] text-[#52677B]">
                                {choice.description}
                              </span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  {errors.service && (
                    <p
                      role="alert"
                      className="mt-4 flex items-center gap-2 text-[13px] font-bold text-[#991B1B]"
                    >
                      <AlertCircle size={15} aria-hidden="true" />
                      {errors.service}
                    </p>
                  )}

                  <div className="mt-8 pt-6 border-t border-[#DCE5EE] flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => handleNextFromStep(1)}
                      className="h-[46px] px-7 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold rounded-[5px] inline-flex items-center gap-2 cursor-pointer"
                    >
                      Continue
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: PROJECT DETAILS */}
              {step === 2 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                    STEP 2 OF 4
                  </p>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-[28px] font-bold text-[#071D3D] tracking-[-0.03em] mb-2 outline-none"
                  >
                    Project details
                  </h2>
                  <p className="text-[15px] text-[#52677B] mb-6">
                    Tell us what you have in mind. Unknown sizes, dates, and artwork will never
                    block a request.
                  </p>

                  {/* Carried-over Print Shop Order when Large-format printing */}
                  {draft.service === 'large-format-printing' && (
                    <div className="mb-6 border border-[#DCE5EE] bg-[#EEF5F9] p-5 rounded-[4px]">
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                        <h3 className="text-[15px] font-bold text-[#071D3D]">
                          Print Shop items ({draft.printItems.length})
                        </h3>
                        <SiteLink
                          href="/print-shop"
                          className="text-[13px] font-bold text-[#0C65B5] hover:underline"
                        >
                          {draft.printItems.length > 0 ? 'Edit in Print Shop' : 'Open Print Shop'}
                        </SiteLink>
                      </div>
                      {draft.printItems.length === 0 ? (
                        <p className="text-[13px] text-[#52677B]">
                          No Print Shop lines selected. You can describe a custom print brief below.
                        </p>
                      ) : (
                        <ul className="divide-y divide-[#DCE5EE]">
                          {draft.printItems.map((line: PrintOrderLine) => {
                            const def = getPrintProductById(line.productId);
                            return (
                              <li
                                key={line.id}
                                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4 text-[13px]"
                              >
                                <div>
                                  <p className="font-bold text-[#071D3D]">
                                    {line.productName} · Qty {line.quantity}
                                  </p>
                                  <p className="text-[#52677B]">
                                    Size: {formatPrintLineSize(line)}
                                    {def?.selectFields
                                      .map(
                                        (f) =>
                                          ` · ${f.label}: ${line.options[f.key] ?? f.defaultValue}`,
                                      )
                                      .join('')}
                                  </p>
                                  {line.notes && (
                                    <p className="text-[#52677B] mt-0.5">Notes: {line.notes}</p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemovePrintLine(line.id)}
                                  className="text-[12px] font-bold text-[#52677B] hover:text-[#991B1B] shrink-0 cursor-pointer"
                                >
                                  Remove
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  )}

                  <div className="space-y-5">
                    {/* Required Description */}
                    <div>
                      <label
                        htmlFor="quote-field-description"
                        className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                      >
                        Short description of the project <span className="text-[#991B1B]">*</span>
                      </label>
                      <textarea
                        id="quote-field-description"
                        rows={4}
                        required
                        value={draft.project.description}
                        onChange={(e) => updateProject('description', e.target.value)}
                        aria-invalid={Boolean(errors.description)}
                        aria-describedby={errors.description ? 'quote-err-description' : undefined}
                        placeholder="Describe what you want to make, where it will go, and any wording or brand details."
                        className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                      />
                      {errors.description && (
                        <p id="quote-err-description" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                          {errors.description}
                        </p>
                      )}
                    </div>

                    {/* Location & Quantity */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-field-location"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Business or site location <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-location"
                          type="text"
                          value={draft.project.location}
                          onChange={(e) => updateProject('location', e.target.value)}
                          placeholder="Neighborhood, borough, or town"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-quantity"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Quantity <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-quantity"
                          type="text"
                          value={draft.project.quantity}
                          onChange={(e) => updateProject('quantity', e.target.value)}
                          placeholder="e.g., 1 sign, 2 vehicles, or unsure"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                      </div>
                    </div>

                    {/* Approximate Dimensions */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="quote-field-width"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Approx. width <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-width"
                          type="number"
                          step="any"
                          min="0"
                          value={draft.project.width}
                          onChange={(e) => updateProject('width', e.target.value)}
                          aria-invalid={Boolean(errors.width)}
                          aria-describedby={errors.width ? 'quote-err-width' : undefined}
                          placeholder="Leave blank if unknown"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                        {errors.width && (
                          <p id="quote-err-width" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                            {errors.width}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-height"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Approx. height <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-height"
                          type="number"
                          step="any"
                          min="0"
                          value={draft.project.height}
                          onChange={(e) => updateProject('height', e.target.value)}
                          aria-invalid={Boolean(errors.height)}
                          aria-describedby={errors.height ? 'quote-err-height' : undefined}
                          placeholder="Leave blank if unknown"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                        {errors.height && (
                          <p id="quote-err-height" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                            {errors.height}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-unit"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Unit
                        </label>
                        <select
                          id="quote-field-unit"
                          value={draft.project.unit}
                          onChange={(e) => updateProject('unit', e.target.value)}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                        >
                          <option value="ft">Feet (ft)</option>
                          <option value="in">Inches (in)</option>
                        </select>
                      </div>
                    </div>

                    {/* Target Date, Design Help, Installation */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label
                          htmlFor="quote-field-targetDate"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Target date <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-targetDate"
                          type="date"
                          value={draft.project.targetDate}
                          onChange={(e) => updateProject('targetDate', e.target.value)}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-designHelp"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Design / artwork help
                        </label>
                        <select
                          id="quote-field-designHelp"
                          value={draft.project.designHelp}
                          onChange={(e) => updateProject('designHelp', e.target.value)}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                        >
                          <option value="Unsure / discuss options">Unsure / discuss options</option>
                          <option value="Print-ready artwork available">Print-ready artwork available</option>
                          <option value="Logo only — need layout">Logo only — need layout</option>
                          <option value="Need design from scratch">Need design from scratch</option>
                        </select>
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-installationNeed"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Installation
                        </label>
                        <select
                          id="quote-field-installationNeed"
                          value={draft.project.installationNeed}
                          onChange={(e) => updateProject('installationNeed', e.target.value)}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                        >
                          <option value="Unsure / discuss options">Unsure / discuss options</option>
                          <option value="Include installation quote">Include installation quote</option>
                          <option value="Production only / pickup">Production only / pickup</option>
                        </select>
                      </div>
                    </div>

                    {/* CONDITIONAL SERVICE-SPECIFIC FIELDS */}
                    {(draft.service === 'storefront-signs' ||
                      draft.service === 'channel-letters' ||
                      draft.service === 'awnings') && (
                      <div className="border-t border-[#DCE5EE] pt-5 space-y-4">
                        <h3 className="text-[14px] font-bold uppercase tracking-[0.06em] text-[#0C65B5]">
                          {SERVICE_LABELS[draft.service]} details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="quote-field-frontage"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Storefront frontage / width <span className="font-normal text-[#52677B]">(optional)</span>
                            </label>
                            <input
                              id="quote-field-frontage"
                              type="text"
                              value={draft.project.frontage}
                              onChange={(e) => updateProject('frontage', e.target.value)}
                              placeholder="e.g., approx. 18 ft wide or unsure"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-existingStructure"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Existing sign or frame
                            </label>
                            <select
                              id="quote-field-existingStructure"
                              value={draft.project.existingStructure}
                              onChange={(e) => updateProject('existingStructure', e.target.value)}
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                            >
                              <option value="Unsure">Unsure</option>
                              <option value="Blank façade — new mounting">Blank façade — new mounting</option>
                              <option value="Existing frame or cabinet to reuse">Existing frame or cabinet to reuse</option>
                              <option value="Replace existing sign completely">Replace existing sign completely</option>
                            </select>
                          </div>
                          {draft.service !== 'awnings' && (
                            <div>
                              <label
                                htmlFor="quote-field-illumination"
                                className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                              >
                                Illumination
                              </label>
                              <select
                                id="quote-field-illumination"
                                value={draft.project.illumination}
                                onChange={(e) => updateProject('illumination', e.target.value)}
                                className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                              >
                                <option value="Unsure">Unsure</option>
                                <option value="Illuminated (front-lit / halo / light box)">Illuminated (front-lit / halo / light box)</option>
                                <option value="Non-illuminated">Non-illuminated</option>
                                <option value="External gooseneck lighting">External gooseneck lighting</option>
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {draft.service === 'window-graphics' && (
                      <div className="border-t border-[#DCE5EE] pt-5 space-y-4">
                        <h3 className="text-[14px] font-bold uppercase tracking-[0.06em] text-[#0C65B5]">
                          Window graphics details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label
                              htmlFor="quote-field-paneCount"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Number of panes <span className="font-normal text-[#52677B]">(optional)</span>
                            </label>
                            <input
                              id="quote-field-paneCount"
                              type="text"
                              value={draft.project.paneCount}
                              onChange={(e) => updateProject('paneCount', e.target.value)}
                              placeholder="e.g., 4 windows + door"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-glassDimensions"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Glass dimensions <span className="font-normal text-[#52677B]">(optional)</span>
                            </label>
                            <input
                              id="quote-field-glassDimensions"
                              type="text"
                              value={draft.project.glassDimensions}
                              onChange={(e) => updateProject('glassDimensions', e.target.value)}
                              placeholder="Approximate sizes or unsure"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-privacyGoal"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Privacy &amp; visibility goal
                            </label>
                            <select
                              id="quote-field-privacyGoal"
                              value={draft.project.privacyGoal}
                              onChange={(e) => updateProject('privacyGoal', e.target.value)}
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                            >
                              <option value="Unsure">Unsure</option>
                              <option value="Full visibility into shop">Full visibility into shop</option>
                              <option value="One-way perforated view">One-way perforated view</option>
                              <option value="Frosted privacy film">Frosted privacy film</option>
                              <option value="Opaque full coverage">Opaque full coverage</option>
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-windowCoverage"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Coverage
                            </label>
                            <select
                              id="quote-field-windowCoverage"
                              value={draft.project.windowCoverage}
                              onChange={(e) => updateProject('windowCoverage', e.target.value)}
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                            >
                              <option value="Unsure">Unsure</option>
                              <option value="Cut vinyl lettering / logo">Cut vinyl lettering / logo</option>
                              <option value="Privacy band / partial glass">Privacy band / partial glass</option>
                              <option value="Full glass coverage">Full glass coverage</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {draft.service === 'vehicle-wraps' && (
                      <div className="border-t border-[#DCE5EE] pt-5 space-y-4">
                        <h3 className="text-[14px] font-bold uppercase tracking-[0.06em] text-[#0C65B5]">
                          Vehicle details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                          <div>
                            <label
                              htmlFor="quote-field-vehicleCount"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Vehicle count
                            </label>
                            <input
                              id="quote-field-vehicleCount"
                              type="text"
                              value={draft.project.vehicleCount}
                              onChange={(e) => updateProject('vehicleCount', e.target.value)}
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-vehicleYear"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Year <span className="font-normal text-[#52677B]">(opt.)</span>
                            </label>
                            <input
                              id="quote-field-vehicleYear"
                              type="text"
                              value={draft.project.vehicleYear}
                              onChange={(e) => updateProject('vehicleYear', e.target.value)}
                              placeholder="e.g., 2024"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-vehicleMake"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Make <span className="font-normal text-[#52677B]">(opt.)</span>
                            </label>
                            <input
                              id="quote-field-vehicleMake"
                              type="text"
                              value={draft.project.vehicleMake}
                              onChange={(e) => updateProject('vehicleMake', e.target.value)}
                              placeholder="e.g., Ford"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-vehicleModel"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Model <span className="font-normal text-[#52677B]">(opt.)</span>
                            </label>
                            <input
                              id="quote-field-vehicleModel"
                              type="text"
                              value={draft.project.vehicleModel}
                              onChange={(e) => updateProject('vehicleModel', e.target.value)}
                              placeholder="e.g., Transit 250"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                        </div>
                        <div className="max-w-[340px]">
                          <label
                            htmlFor="quote-field-vehicleCoverage"
                            className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                          >
                            Coverage area
                          </label>
                          <select
                            id="quote-field-vehicleCoverage"
                            value={draft.project.vehicleCoverage}
                            onChange={(e) => updateProject('vehicleCoverage', e.target.value)}
                            className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                          >
                            <option value="Unsure">Unsure</option>
                            <option value="Full wrap">Full wrap</option>
                            <option value="Partial wrap">Partial wrap</option>
                            <option value="Cut lettering / decals">Cut lettering / decals</option>
                            <option value="Vehicle magnets">Vehicle magnets</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {draft.service === 'large-format-printing' && (
                      <div className="border-t border-[#DCE5EE] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="quote-field-handoffPreference"
                            className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                          >
                            Pickup or delivery preference
                          </label>
                          <select
                            id="quote-field-handoffPreference"
                            value={draft.project.handoffPreference}
                            onChange={(e) => updateProject('handoffPreference', e.target.value)}
                            className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                          >
                            <option value="Undecided">Undecided</option>
                            <option value="Pickup in Brooklyn">Pickup in Brooklyn</option>
                            <option value="Delivery request">Delivery request</option>
                          </select>
                        </div>
                        <div>
                          <label
                            htmlFor="quote-field-artworkReadiness"
                            className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                          >
                            Artwork readiness
                          </label>
                          <select
                            id="quote-field-artworkReadiness"
                            value={draft.project.artworkReadiness}
                            onChange={(e) => updateProject('artworkReadiness', e.target.value)}
                            className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                          >
                            <option value="Unsure">Unsure</option>
                            <option value="Print-ready file available">Print-ready file available</option>
                            <option value="File needs review or adjustments">File needs review or adjustments</option>
                            <option value="Need design help">Need design help</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {draft.service === 'interior-signage' && (
                      <div className="border-t border-[#DCE5EE] pt-5 space-y-4">
                        <h3 className="text-[14px] font-bold uppercase tracking-[0.06em] text-[#0C65B5]">
                          Interior signage details
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label
                              htmlFor="quote-field-interiorRoom"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Room / area <span className="font-normal text-[#52677B]">(opt.)</span>
                            </label>
                            <input
                              id="quote-field-interiorRoom"
                              type="text"
                              value={draft.project.interiorRoom}
                              onChange={(e) => updateProject('interiorRoom', e.target.value)}
                              placeholder="e.g., Lobby, hallway"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-interiorSurface"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Surface <span className="font-normal text-[#52677B]">(opt.)</span>
                            </label>
                            <input
                              id="quote-field-interiorSurface"
                              type="text"
                              value={draft.project.interiorSurface}
                              onChange={(e) => updateProject('interiorSurface', e.target.value)}
                              placeholder="e.g., Drywall, glass, wood"
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="quote-field-mountingNeeds"
                              className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                            >
                              Mounting needs
                            </label>
                            <select
                              id="quote-field-mountingNeeds"
                              value={draft.project.mountingNeeds}
                              onChange={(e) => updateProject('mountingNeeds', e.target.value)}
                              className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                            >
                              <option value="Unsure">Unsure</option>
                              <option value="Standoffs">Standoffs</option>
                              <option value="Flush wall mount / adhesive">Flush wall mount / adhesive</option>
                              <option value="Suspended / hanging">Suspended / hanging</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Optional Reference Files */}
                    <div className="border-t border-[#DCE5EE] pt-5">
                      <label
                        htmlFor="quote-file-input"
                        className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                      >
                        Reference photos or artwork{' '}
                        <span className="font-normal text-[#52677B]">(optional)</span>
                      </label>
                      <p className="text-[13px] text-[#52677B] mb-3">
                        Up to {config.maxAttachments} files total ({config.allowedFormats.join(', ')},
                        max {config.maxAttachmentMb} MiB each).
                      </p>

                      {draft.attachmentNamesNeedingReattach.length > 0 && files.length === 0 && (
                        <div className="mb-3 bg-[#EEF5F9] border-l-2 border-[#0C65B5] px-3.5 py-2.5 text-[12px] text-[#071D3D]">
                          Browser drafts do not store file data. Please reattach:{' '}
                          <strong>{draft.attachmentNamesNeedingReattach.join(', ')}</strong>
                        </div>
                      )}

                      <input
                        ref={fileInputRef}
                        id="quote-file-input"
                        type="file"
                        multiple
                        accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                      <button
                        type="button"
                        disabled={files.length >= config.maxAttachments}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 h-[42px] px-4 border border-[#071D3D] rounded-[4px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <Upload size={15} aria-hidden="true" />
                        Choose files ({files.length}/{config.maxAttachments})
                      </button>

                      {fileError && (
                        <p role="alert" className="mt-2 text-[12px] font-bold text-[#991B1B]">
                          {fileError}
                        </p>
                      )}

                      {files.length > 0 && (
                        <ul className="mt-3 divide-y divide-[#DCE5EE] border border-[#DCE5EE] rounded-[4px]">
                          {files.map((file, idx) => (
                            <li
                              key={`${file.name}-${idx}`}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-4 text-[13px]"
                            >
                              <span className="inline-flex items-center gap-2 text-[#071D3D] min-w-0">
                                <FileText size={14} className="shrink-0 text-[#0C65B5]" aria-hidden="true" />
                                <span className="truncate font-bold">{file.name}</span>
                                <span className="text-[#52677B] shrink-0">
                                  ({formatFileSize(file.size)})
                                </span>
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveFile(idx)}
                                className="inline-flex items-center gap-1 text-[12px] font-bold text-[#52677B] hover:text-[#991B1B] cursor-pointer shrink-0"
                              >
                                <Trash2 size={13} aria-hidden="true" />
                                Remove
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#DCE5EE] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="h-[46px] px-5 border border-[#CBD5E1] rounded-[5px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNextFromStep(2)}
                      className="h-[46px] px-7 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold rounded-[5px] inline-flex items-center gap-2 cursor-pointer"
                    >
                      Continue
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: YOUR CONTACT */}
              {step === 3 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                    STEP 3 OF 4
                  </p>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-[28px] font-bold text-[#071D3D] tracking-[-0.03em] mb-2 outline-none"
                  >
                    Your contact
                  </h2>
                  <p className="text-[15px] text-[#52677B] mb-6">
                    Provide your name and at least one way to reach you (email or phone). No
                    account, payment method, or marketing signup required.
                  </p>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-field-name"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Your name <span className="text-[#991B1B]">*</span>
                        </label>
                        <input
                          id="quote-field-name"
                          type="text"
                          required
                          autoComplete="name"
                          value={draft.contact.name}
                          onChange={(e) => updateContact('name', e.target.value)}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'quote-err-name' : undefined}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                        {errors.name && (
                          <p id="quote-err-name" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                            {errors.name}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-businessName"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Business name <span className="font-normal text-[#52677B]">(optional)</span>
                        </label>
                        <input
                          id="quote-field-businessName"
                          type="text"
                          autoComplete="organization"
                          value={draft.contact.businessName}
                          onChange={(e) => updateContact('businessName', e.target.value)}
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="quote-field-email"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Email address
                        </label>
                        <input
                          id="quote-field-email"
                          type="email"
                          autoComplete="email"
                          value={draft.contact.email}
                          onChange={(e) => updateContact('email', e.target.value)}
                          aria-invalid={Boolean(errors.email)}
                          aria-describedby={errors.email ? 'quote-err-email' : undefined}
                          placeholder="name@company.com"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                        {errors.email && (
                          <p id="quote-err-email" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                            {errors.email}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="quote-field-phone"
                          className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                        >
                          Phone number
                        </label>
                        <input
                          id="quote-field-phone"
                          type="tel"
                          autoComplete="tel"
                          value={draft.contact.phone}
                          onChange={(e) => updateContact('phone', e.target.value)}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? 'quote-err-phone' : undefined}
                          placeholder="(555) 555-5555"
                          className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                        />
                        {errors.phone && (
                          <p id="quote-err-phone" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                            {errors.phone}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="max-w-[280px]">
                      <label
                        htmlFor="quote-field-preferredMethod"
                        className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                      >
                        Preferred contact method
                      </label>
                      <select
                        id="quote-field-preferredMethod"
                        value={draft.contact.preferredMethod}
                        onChange={(e) => updateContact('preferredMethod', e.target.value)}
                        className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                      >
                        <option value="Email or phone">Email or phone</option>
                        <option value="Email">Email</option>
                        <option value="Phone call">Phone call</option>
                        <option value="Text message">Text message</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="quote-field-notes"
                        className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                      >
                        Additional notes <span className="font-normal text-[#52677B]">(optional)</span>
                      </label>
                      <textarea
                        id="quote-field-notes"
                        rows={3}
                        value={draft.contact.notes}
                        onChange={(e) => updateContact('notes', e.target.value)}
                        placeholder="Best times to reach you or access notes for the site."
                        className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] focus:border-[#0C65B5]"
                      />
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-[#DCE5EE] flex items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="h-[46px] px-5 border border-[#CBD5E1] rounded-[5px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] inline-flex items-center gap-2 cursor-pointer"
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => handleNextFromStep(3)}
                      className="h-[46px] px-7 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold rounded-[5px] inline-flex items-center gap-2 cursor-pointer"
                    >
                      Review request
                      <ArrowRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: REVIEW & SEND */}
              {step === 4 && (
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                    STEP 4 OF 4
                  </p>
                  <h2
                    ref={stepHeadingRef}
                    tabIndex={-1}
                    className="text-[28px] font-bold text-[#071D3D] tracking-[-0.03em] mb-2 outline-none"
                  >
                    Review &amp; send
                  </h2>
                  <p className="text-[15px] text-[#52677B] mb-6">
                    Confirm your project summary before saving it for review. No price or turnaround
                    time is promised upon submission.
                  </p>

                  <div className="divide-y divide-[#DCE5EE] border-t border-b border-[#DCE5EE]">
                    {/* Section 1: Service */}
                    <div className="py-5 flex items-start justify-between gap-4">
                      <div className="text-[14px] space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B]">
                          Service &amp; context
                        </p>
                        <p className="font-bold text-[#071D3D] text-[16px]">
                          {SERVICE_LABELS[draft.service] || draft.service}
                        </p>
                        {draft.product && (
                          <p className="text-[#52677B]">
                            Product: {PRODUCT_LABELS[draft.product] || draft.product}
                          </p>
                        )}
                        {draft.industry && (
                          <p className="text-[#52677B]">
                            Industry: {INDUSTRY_LABELS[draft.industry] || draft.industry}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(1)}
                        className="text-[13px] font-bold text-[#0C65B5] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>

                    {/* Section 2: Project details */}
                    <div className="py-5 flex items-start justify-between gap-4">
                      <div className="text-[14px] space-y-1.5 max-w-[60ch]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B]">
                          Project details
                        </p>
                        <p className="text-[#071D3D] whitespace-pre-wrap">
                          {relevantReviewFields.description}
                        </p>
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-2 text-[13px]">
                          {relevantReviewFields.location && (
                            <>
                              <dt className="text-[#52677B]">Location</dt>
                              <dd className="text-[#071D3D] font-bold">{relevantReviewFields.location}</dd>
                            </>
                          )}
                          {(relevantReviewFields.width || relevantReviewFields.height) && (
                            <>
                              <dt className="text-[#52677B]">Approx. size</dt>
                              <dd className="text-[#071D3D] font-bold">
                                {relevantReviewFields.width || '?'} × {relevantReviewFields.height || '?'}{' '}
                                {relevantReviewFields.unit}
                              </dd>
                            </>
                          )}
                          {relevantReviewFields.quantity && (
                            <>
                              <dt className="text-[#52677B]">Quantity</dt>
                              <dd className="text-[#071D3D] font-bold">{relevantReviewFields.quantity}</dd>
                            </>
                          )}
                          {relevantReviewFields.targetDate && (
                            <>
                              <dt className="text-[#52677B]">Target date</dt>
                              <dd className="text-[#071D3D] font-bold">{relevantReviewFields.targetDate}</dd>
                            </>
                          )}
                          {relevantReviewFields.designHelp && (
                            <>
                              <dt className="text-[#52677B]">Design help</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.designHelp}</dd>
                            </>
                          )}
                          {relevantReviewFields.installationNeed && (
                            <>
                              <dt className="text-[#52677B]">Installation</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.installationNeed}</dd>
                            </>
                          )}
                          {relevantReviewFields.frontage && (
                            <>
                              <dt className="text-[#52677B]">Frontage</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.frontage}</dd>
                            </>
                          )}
                          {relevantReviewFields.existingStructure && (
                            <>
                              <dt className="text-[#52677B]">Existing structure</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.existingStructure}</dd>
                            </>
                          )}
                          {relevantReviewFields.illumination && (
                            <>
                              <dt className="text-[#52677B]">Illumination</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.illumination}</dd>
                            </>
                          )}
                          {relevantReviewFields.paneCount && (
                            <>
                              <dt className="text-[#52677B]">Panes</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.paneCount}</dd>
                            </>
                          )}
                          {relevantReviewFields.glassDimensions && (
                            <>
                              <dt className="text-[#52677B]">Glass dimensions</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.glassDimensions}</dd>
                            </>
                          )}
                          {relevantReviewFields.privacyGoal && (
                            <>
                              <dt className="text-[#52677B]">Privacy goal</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.privacyGoal}</dd>
                            </>
                          )}
                          {relevantReviewFields.windowCoverage && (
                            <>
                              <dt className="text-[#52677B]">Window coverage</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.windowCoverage}</dd>
                            </>
                          )}
                          {relevantReviewFields.vehicleCount && (
                            <>
                              <dt className="text-[#52677B]">Vehicle count</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.vehicleCount}</dd>
                            </>
                          )}
                          {(relevantReviewFields.vehicleYear ||
                            relevantReviewFields.vehicleMake ||
                            relevantReviewFields.vehicleModel) && (
                            <>
                              <dt className="text-[#52677B]">Vehicle</dt>
                              <dd className="text-[#071D3D]">
                                {[
                                  relevantReviewFields.vehicleYear,
                                  relevantReviewFields.vehicleMake,
                                  relevantReviewFields.vehicleModel,
                                ]
                                  .filter(Boolean)
                                  .join(' ')}
                              </dd>
                            </>
                          )}
                          {relevantReviewFields.vehicleCoverage && (
                            <>
                              <dt className="text-[#52677B]">Coverage</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.vehicleCoverage}</dd>
                            </>
                          )}
                          {relevantReviewFields.handoffPreference && (
                            <>
                              <dt className="text-[#52677B]">Handoff</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.handoffPreference}</dd>
                            </>
                          )}
                          {relevantReviewFields.artworkReadiness && (
                            <>
                              <dt className="text-[#52677B]">Artwork readiness</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.artworkReadiness}</dd>
                            </>
                          )}
                          {relevantReviewFields.interiorRoom && (
                            <>
                              <dt className="text-[#52677B]">Room / area</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.interiorRoom}</dd>
                            </>
                          )}
                          {relevantReviewFields.interiorSurface && (
                            <>
                              <dt className="text-[#52677B]">Surface</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.interiorSurface}</dd>
                            </>
                          )}
                          {relevantReviewFields.mountingNeeds && (
                            <>
                              <dt className="text-[#52677B]">Mounting</dt>
                              <dd className="text-[#071D3D]">{relevantReviewFields.mountingNeeds}</dd>
                            </>
                          )}
                        </dl>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="text-[13px] font-bold text-[#0C65B5] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>

                    {/* Section 2b: Print Shop lines (only when Large-format printing) */}
                    {draft.service === 'large-format-printing' && draft.printItems.length > 0 && (
                      <div className="py-5 flex items-start justify-between gap-4">
                        <div className="text-[13px] space-y-2 w-full">
                          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B]">
                            Print Shop order lines ({draft.printItems.length})
                          </p>
                          <ul className="space-y-2">
                            {draft.printItems.map((line) => {
                              const def = getPrintProductById(line.productId);
                              return (
                                <li
                                  key={line.id}
                                  className="bg-[#EEF5F9] border border-[#DCE5EE] px-3.5 py-2.5 rounded-[4px]"
                                >
                                  <p className="font-bold text-[#071D3D]">
                                    {line.productName} · Qty {line.quantity}
                                  </p>
                                  <p className="text-[#52677B]">
                                    Size: {formatPrintLineSize(line)}
                                    {def?.selectFields
                                      .map(
                                        (f) =>
                                          ` · ${f.label}: ${line.options[f.key] ?? f.defaultValue}`,
                                      )
                                      .join('')}
                                  </p>
                                  {line.notes && (
                                    <p className="text-[#52677B]">Notes: {line.notes}</p>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        <SiteLink
                          href="/print-shop"
                          className="text-[13px] font-bold text-[#0C65B5] hover:underline shrink-0"
                        >
                          Edit
                        </SiteLink>
                      </div>
                    )}

                    {/* Section 2c: Attachments */}
                    <div className="py-5 flex items-start justify-between gap-4">
                      <div className="text-[13px]">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B] mb-1.5">
                          Attachments
                        </p>
                        {files.length === 0 ? (
                          <p className="text-[#52677B]">No files attached.</p>
                        ) : (
                          <ul className="space-y-1">
                            {files.map((f, i) => (
                              <li key={`${f.name}-${i}`} className="inline-flex items-center gap-1.5 text-[#071D3D] mr-4">
                                <Paperclip size={13} className="text-[#0C65B5]" aria-hidden="true" />
                                <span className="font-bold">{f.name}</span>
                                <span className="text-[#52677B]">({formatFileSize(f.size)})</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(2)}
                        className="text-[13px] font-bold text-[#0C65B5] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>

                    {/* Section 3: Contact */}
                    <div className="py-5 flex items-start justify-between gap-4">
                      <div className="text-[13px] space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B]">
                          Contact details
                        </p>
                        <p className="font-bold text-[#071D3D] text-[15px]">
                          {draft.contact.name}
                          {draft.contact.businessName ? ` — ${draft.contact.businessName}` : ''}
                        </p>
                        {draft.contact.email && (
                          <p className="text-[#52677B]">Email: {draft.contact.email}</p>
                        )}
                        {draft.contact.phone && (
                          <p className="text-[#52677B]">Phone: {draft.contact.phone}</p>
                        )}
                        <p className="text-[#52677B]">
                          Preferred method: {draft.contact.preferredMethod}
                        </p>
                        {draft.contact.notes && (
                          <p className="text-[#52677B]">Notes: {draft.contact.notes}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(3)}
                        className="text-[13px] font-bold text-[#0C65B5] hover:underline shrink-0 cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="mt-5 p-4 border border-[#991B1B]/40 bg-[#FEF2F2] text-[#991B1B] text-[13px] font-bold rounded-[4px] flex items-start gap-2.5"
                    >
                      <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                  )}

                  <p className="mt-5 text-[12px] leading-[1.6] text-[#52677B]">
                    Submitting saves your project details for review inside this private preview. No
                    email notification, invoice, or automated reply is sent.
                  </p>

                  <div className="mt-6 pt-6 border-t border-[#DCE5EE] flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => goToStep(3)}
                      className="h-[46px] px-5 border border-[#CBD5E1] rounded-[5px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                      Back
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitQuote}
                      className="h-[48px] px-8 bg-[#0C65B5] hover:bg-[#095294] disabled:bg-[#52677B] text-white text-[14px] font-bold rounded-[5px] inline-flex items-center gap-2 cursor-pointer"
                    >
                      {submitting ? 'Saving request…' : 'Send quote request'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
