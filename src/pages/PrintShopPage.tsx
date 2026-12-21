import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pencil, Trash2, X } from 'lucide-react';
import { PRINT_SHOP_PRODUCTS, getPrintProductById } from '../data/printShopData';
import type { PrintOrderLine, PrintProductDefinition } from '../types/site';
import {
  createStablePrintLineId,
  formatPrintLineSize,
  validatePrintLineInput,
} from '../utils/printShop';
import { clearPrintOrder, loadPrintOrder, savePrintOrder } from '../utils/quoteDraft';
import { SiteLink } from '../components/RouterContext';
import { FinalCtaStrip } from '../components/SharedSections';

function PrintProductIllustration({
  productId,
  alt,
}: {
  productId: string;
  alt: string;
}) {
  return (
    <div
      className="aspect-[4/3] w-full bg-[#EEF5F9] border-b border-[#DCE5EE] flex items-center justify-center p-6"
      role="img"
      aria-label={alt}
    >
      {productId === 'vinyl-banners' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <rect x="20" y="34" width="220" height="100" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <rect x="28" y="42" width="204" height="84" fill="#0C65B5" fillOpacity="0.08" stroke="#0C65B5" strokeWidth="1" strokeDasharray="4 3" />
          <circle cx="32" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="130" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="228" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="32" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="130" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="228" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <rect x="64" y="70" width="132" height="12" fill="#071D3D" />
          <rect x="86" y="90" width="88" height="7" fill="#0C65B5" />
          <line x1="20" y1="150" x2="240" y2="150" stroke="#52677B" strokeWidth="1" />
          <line x1="20" y1="145" x2="20" y2="155" stroke="#52677B" strokeWidth="1" />
          <line x1="240" y1="145" x2="240" y2="155" stroke="#52677B" strokeWidth="1" />
          <text x="130" y="164" textAnchor="middle" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">WIDTH × HEIGHT (FT)</text>
        </svg>
      )}
      {productId === 'mesh-banners' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <defs>
            <pattern id="meshPattern" width="8" height="8" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="#0C65B5" fillOpacity="0.35" />
              <circle cx="6" cy="6" r="1" fill="#0C65B5" fillOpacity="0.35" />
            </pattern>
          </defs>
          <rect x="20" y="34" width="220" height="100" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <rect x="28" y="42" width="204" height="84" fill="url(#meshPattern)" stroke="#0C65B5" strokeWidth="1" />
          <circle cx="32" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="130" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="228" cy="46" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="32" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="130" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <circle cx="228" cy="122" r="4" fill="#EEF5F9" stroke="#071D3D" strokeWidth="1.5" />
          <rect x="58" y="68" width="144" height="32" fill="#FFFFFF" fillOpacity="0.9" stroke="#DCE5EE" strokeWidth="1" />
          <rect x="74" y="76" width="112" height="8" fill="#071D3D" />
          <rect x="96" y="89" width="68" height="5" fill="#0C65B5" />
          <text x="130" y="156" textAnchor="middle" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">AIRFLOW MESH · HEMS &amp; GROMMETS</text>
        </svg>
      )}
      {productId === 'corrugated-plastic-signs' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <line x1="88" y1="112" x2="88" y2="156" stroke="#52677B" strokeWidth="2.5" />
          <line x1="172" y1="112" x2="172" y2="156" stroke="#52677B" strokeWidth="2.5" />
          <line x1="88" y1="138" x2="172" y2="138" stroke="#52677B" strokeWidth="2" />
          <rect x="54" y="24" width="152" height="90" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <rect x="64" y="34" width="132" height="70" fill="#0C65B5" fillOpacity="0.08" />
          <rect x="82" y="54" width="96" height="12" fill="#071D3D" />
          <rect x="98" y="74" width="64" height="7" fill="#0C65B5" />
          <line x1="60" y1="114" x2="60" y2="119" stroke="#071D3D" strokeWidth="1" />
          <line x1="68" y1="114" x2="68" y2="119" stroke="#071D3D" strokeWidth="1" />
          <line x1="76" y1="114" x2="76" y2="119" stroke="#071D3D" strokeWidth="1" />
          <line x1="184" y1="114" x2="184" y2="119" stroke="#071D3D" strokeWidth="1" />
          <line x1="192" y1="114" x2="192" y2="119" stroke="#071D3D" strokeWidth="1" />
          <line x1="200" y1="114" x2="200" y2="119" stroke="#071D3D" strokeWidth="1" />
          <text x="130" y="167" textAnchor="middle" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">FLUTED PANEL · OPTIONAL STAKES</text>
        </svg>
      )}
      {productId === 'retractable-banners' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <rect x="94" y="14" width="72" height="6" fill="#071D3D" />
          <rect x="96" y="20" width="68" height="126" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <rect x="104" y="28" width="52" height="44" fill="#0C65B5" fillOpacity="0.12" />
          <rect x="108" y="42" width="44" height="8" fill="#071D3D" />
          <rect x="114" y="55" width="32" height="5" fill="#0C65B5" />
          <line x1="106" y1="88" x2="154" y2="88" stroke="#071D3D" strokeWidth="2" />
          <line x1="106" y1="98" x2="146" y2="98" stroke="#52677B" strokeWidth="2" />
          <line x1="106" y1="108" x2="150" y2="108" stroke="#52677B" strokeWidth="2" />
          <rect x="86" y="146" width="88" height="10" rx="2" fill="#071D3D" />
          <line x1="94" y1="156" x2="94" y2="162" stroke="#071D3D" strokeWidth="3" />
          <line x1="166" y1="156" x2="166" y2="162" stroke="#071D3D" strokeWidth="3" />
          <text x="190" y="84" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">33″ or 36″</text>
          <text x="190" y="97" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">WIDE</text>
        </svg>
      )}
      {productId === 'sidewalk-signs' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <path d="M88 18 H150 L166 150 H72 L88 18 Z" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <path d="M150 18 L188 148 H172 L150 60" fill="#DCE5EE" stroke="#071D3D" strokeWidth="2" />
          <rect x="88" y="38" width="60" height="84" fill="#0C65B5" fillOpacity="0.1" stroke="#0C65B5" strokeWidth="1.5" />
          <rect x="96" y="58" width="44" height="8" fill="#071D3D" />
          <rect x="102" y="74" width="32" height="5" fill="#0C65B5" />
          <line x1="98" y1="90" x2="138" y2="90" stroke="#52677B" strokeWidth="2" />
          <line x1="112" y1="150" x2="112" y2="156" stroke="#071D3D" strokeWidth="3" />
          <line x1="128" y1="150" x2="128" y2="156" stroke="#071D3D" strokeWidth="3" />
          <text x="130" y="167" textAnchor="middle" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">SIGNICADE A-FRAME · 24 × 36 IN</text>
        </svg>
      )}
      {productId === 'vehicle-magnets' && (
        <svg viewBox="0 0 260 170" className="w-full h-full max-w-[230px]" fill="none" aria-hidden="true">
          <rect x="40" y="34" width="180" height="96" rx="14" fill="#FFFFFF" stroke="#071D3D" strokeWidth="2.5" />
          <rect x="48" y="42" width="164" height="80" rx="10" fill="#0C65B5" fillOpacity="0.08" stroke="#0C65B5" strokeWidth="1" strokeDasharray="4 3" />
          <rect x="74" y="64" width="112" height="12" fill="#071D3D" />
          <rect x="90" y="84" width="80" height="7" fill="#0C65B5" />
          <rect x="82" y="99" width="96" height="5" fill="#52677B" />
          <path d="M52 34 C44 34 40 40 40 48" stroke="#0C65B5" strokeWidth="2.5" />
          <text x="130" y="152" textAnchor="middle" fill="#52677B" fontSize="10" fontFamily="Arial, sans-serif">ROUNDED OR SQUARE CORNERS</text>
          <text x="130" y="165" textAnchor="middle" fill="#52677B" fontSize="9.5" fontFamily="Arial, sans-serif">QTY = INDIVIDUAL MAGNETS (2 = PAIR)</text>
        </svg>
      )}
    </div>
  );
}

interface DialogFormState {
  presetSize: string;
  customWidth: string;
  customHeight: string;
  options: Record<string, string>;
  quantity: string;
  notes: string;
}

function buildDefaultForm(def: PrintProductDefinition): DialogFormState {
  const options: Record<string, string> = {};
  for (const field of def.selectFields) {
    options[field.key] = field.defaultValue;
  }
  return {
    presetSize: def.defaultSize,
    customWidth: '',
    customHeight: '',
    options,
    quantity: '1',
    notes: '',
  };
}

function buildFormFromLine(def: PrintProductDefinition, line: PrintOrderLine): DialogFormState {
  const options: Record<string, string> = {};
  for (const field of def.selectFields) {
    options[field.key] = line.options[field.key] ?? field.defaultValue;
  }
  return {
    presetSize: line.sizeMode === 'custom' ? 'Custom size' : line.presetSize,
    customWidth: line.sizeMode === 'custom' && line.width ? String(line.width) : '',
    customHeight: line.sizeMode === 'custom' && line.height ? String(line.height) : '',
    options,
    quantity: String(line.quantity),
    notes: line.notes,
  };
}

export function PrintShopPage() {
  const [orderLines, setOrderLines] = useState<PrintOrderLine[]>(() => loadPrintOrder());
  const [activeProduct, setActiveProduct] = useState<PrintProductDefinition | null>(null);
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [formState, setFormState] = useState<DialogFormState | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [confirmClear, setConfirmClear] = useState(false);

  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const dialogHeadingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    savePrintOrder(orderLines);
  }, [orderLines]);

  useEffect(() => {
    if (!activeProduct) return;
    dialogHeadingRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDialog();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeProduct]);

  function openNewDialog(def: PrintProductDefinition, triggerEl: HTMLElement) {
    lastTriggerRef.current = triggerEl;
    setEditingLineId(null);
    setFormState(buildDefaultForm(def));
    setErrors({});
    setActiveProduct(def);
  }

  function openEditDialog(line: PrintOrderLine, triggerEl: HTMLElement) {
    const def = getPrintProductById(line.productId);
    if (!def) return;
    lastTriggerRef.current = triggerEl;
    setEditingLineId(line.id);
    setFormState(buildFormFromLine(def, line));
    setErrors({});
    setActiveProduct(def);
  }

  function closeDialog() {
    setActiveProduct(null);
    setEditingLineId(null);
    setFormState(null);
    setErrors({});
    const trigger = lastTriggerRef.current;
    if (trigger && document.body.contains(trigger)) {
      requestAnimationFrame(() => trigger.focus());
    }
  }

  function handleSaveLine(e: React.FormEvent) {
    e.preventDefault();
    if (!activeProduct || !formState) return;
    const isCustom = activeProduct.allowsCustomSize && formState.presetSize === 'Custom size';
    const check = validatePrintLineInput(activeProduct, {
      sizeMode: isCustom ? 'custom' : 'preset',
      width: formState.customWidth,
      height: formState.customHeight,
      quantity: formState.quantity,
    });
    if (!check.valid) {
      setErrors(check.errors);
      const firstKey = Object.keys(check.errors)[0];
      const fieldEl = document.getElementById(`print-field-${firstKey}`);
      fieldEl?.focus();
      return;
    }

    const line: PrintOrderLine = {
      id: editingLineId || createStablePrintLineId(),
      productId: activeProduct.id,
      productName: activeProduct.name,
      sizeMode: isCustom ? 'custom' : 'preset',
      presetSize: isCustom ? 'Custom size' : formState.presetSize,
      width: isCustom ? Number(formState.customWidth) : undefined,
      height: isCustom ? Number(formState.customHeight) : undefined,
      unit: activeProduct.unit,
      options: { ...formState.options },
      quantity: Number(formState.quantity.trim()),
      notes: formState.notes.trim(),
    };

    setOrderLines((prev) =>
      editingLineId
        ? prev.map((existing) => (existing.id === editingLineId ? line : existing))
        : [...prev, line],
    );
    setStatusMessage(
      editingLineId
        ? `Updated ${activeProduct.name} in your print order.`
        : `Added ${activeProduct.name} to your print order.`,
    );
    closeDialog();
  }

  function handleRemoveLine(id: string, name: string) {
    setOrderLines((prev) => prev.filter((item) => item.id !== id));
    setStatusMessage(`Removed ${name} from your print order.`);
  }

  function handleClearOrder() {
    setOrderLines([]);
    clearPrintOrder();
    setConfirmClear(false);
    setStatusMessage('Print order cleared.');
  }

  const totalUnits = orderLines.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {/* Header Band */}
      <section className="bg-white pt-12 pb-12 lg:pt-16 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              PRINT SHOP
            </p>
            <h1 className="text-[40px] md:text-[54px] font-extrabold leading-[1.02] tracking-[-0.045em] text-[#071D3D] mb-4">
              Choose your print pieces.
              <br />
              <span className="text-[#0C65B5]">Pricing confirmed by quote.</span>
            </h1>
            <p className="text-[16px] leading-[1.65] text-[#52677B] max-w-[68ch]">
              Select sizes, finishing, and quantities for banners, rigid signs, retractable stands,
              sidewalk displays, and vehicle magnets. Add as many configurations as you need, then
              send your itemized list with your quote request. No payment is collected online.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right motion-reveal">
            <SiteLink
              href="/quote?service=large-format-printing"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
            >
              Need a custom print brief? Start a quote
              <ArrowRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      {/* Main Grid + Order Summary */}
      <section className="bg-[#EEF5F9] py-14 lg:py-20">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* 6 Product Cards */}
          <div className="lg:col-span-8 motion-stagger grid grid-cols-1 sm:grid-cols-2 gap-6">
            {PRINT_SHOP_PRODUCTS.map((product) => {
              const matchingCount = orderLines.filter((l) => l.productId === product.id).length;
              return (
                <article
                  key={product.id}
                  className="bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <PrintProductIllustration
                      productId={product.id}
                      alt={product.illustrationAlt}
                    />
                    <div className="p-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-2">
                        {product.kicker}
                      </p>
                      <h2 className="text-[22px] font-bold text-[#071D3D] leading-[1.15] tracking-[-0.02em] mb-2">
                        {product.name}
                      </h2>
                      <p className="text-[14px] leading-[1.6] text-[#52677B] mb-4">
                        {product.shortDesc}
                      </p>
                      <p className="text-[12px] text-[#52677B] border-t border-[#DCE5EE] pt-3">
                        Pricing confirmed by quote
                        {matchingCount > 0 ? ` · ${matchingCount} in order` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={(e) => openNewDialog(product, e.currentTarget)}
                      className="w-full h-[44px] bg-[#071D3D] hover:bg-[#0C65B5] text-white text-[13px] font-bold rounded-[5px] cursor-pointer transition-colors"
                    >
                      Sizes &amp; options
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Sticky Order Summary */}
          <aside
            aria-label="Your print order"
            className="lg:col-span-4 lg:sticky lg:top-6 bg-white border border-[#DCE5EE] rounded-[4px] p-6"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-[#DCE5EE] pb-4 mb-4">
              <h2 className="text-[20px] font-bold text-[#071D3D]">Your print order</h2>
              <span className="text-[12px] font-bold text-[#0C65B5] tabular-nums">
                {orderLines.length} {orderLines.length === 1 ? 'line' : 'lines'}
              </span>
            </div>

            <div aria-live="polite" className="sr-only">
              {statusMessage}
            </div>
            {statusMessage && (
              <p className="text-[12px] font-bold text-[#0C65B5] bg-[#EEF5F9] border border-[#DCE5EE] px-3 py-2 rounded-[4px] mb-4">
                {statusMessage}
              </p>
            )}

            {orderLines.length === 0 ? (
              <div className="py-6 text-[14px] leading-[1.6] text-[#52677B]">
                <p className="mb-3">
                  No print items added yet. Open any product card to configure sizes, options, and
                  quantities.
                </p>
                <p className="text-[13px]">
                  Your draft stays saved in this browser so you can continue later.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#DCE5EE] mb-5">
                {orderLines.map((line) => {
                  const def = getPrintProductById(line.productId);
                  return (
                    <li key={line.id} className="py-4 first:pt-0">
                      <div className="flex items-start justify-between gap-3 mb-1">
                        <h3 className="text-[15px] font-bold text-[#071D3D]">{line.productName}</h3>
                        <span className="text-[12px] font-bold text-[#071D3D] tabular-nums shrink-0">
                          Qty {line.quantity}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#52677B] mb-1">
                        Size: <strong className="text-[#071D3D]">{formatPrintLineSize(line)}</strong>
                      </p>
                      {def?.selectFields.map((field) => (
                        <p key={field.key} className="text-[13px] text-[#52677B]">
                          {field.label}:{' '}
                          <span className="text-[#071D3D]">
                            {line.options[field.key] ?? field.defaultValue}
                          </span>
                        </p>
                      ))}
                      {line.notes && (
                        <p className="text-[12px] text-[#52677B] mt-1.5 bg-[#EEF5F9] px-2.5 py-1.5 rounded-[3px]">
                          Notes: {line.notes}
                        </p>
                      )}
                      <div className="flex items-center gap-4 mt-2.5">
                        <button
                          type="button"
                          onClick={(e) => openEditDialog(line, e.currentTarget)}
                          className="inline-flex items-center gap-1 text-[12px] font-bold text-[#0C65B5] hover:underline cursor-pointer"
                        >
                          <Pencil size={12} aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveLine(line.id, line.productName)}
                          className="inline-flex items-center gap-1 text-[12px] font-bold text-[#52677B] hover:text-[#991B1B] cursor-pointer"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {orderLines.length > 0 && (
              <p className="text-[12px] text-[#52677B] mb-4 border-t border-[#DCE5EE] pt-3">
                Total requested pieces/sets: <strong className="text-[#071D3D]">{totalUnits}</strong>
                . Pricing, materials, and finishing are confirmed with your quote.
              </p>
            )}

            <SiteLink
              href="/quote?service=large-format-printing"
              className="motion-btn-primary w-full h-[46px] bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold rounded-[5px] inline-flex items-center justify-center gap-2 mb-3"
            >
              Continue to quote
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>

            <SiteLink
              href="/guides/print-ready-artwork"
              className="block text-center text-[13px] font-bold text-[#071D3D] hover:text-[#0C65B5] py-1.5"
            >
              Read the print-ready artwork guide
            </SiteLink>

            {orderLines.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[#DCE5EE]">
                {!confirmClear ? (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="text-[12px] font-bold text-[#52677B] hover:text-[#991B1B] cursor-pointer"
                  >
                    Clear print order
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#071D3D] font-bold">Remove all items?</span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={handleClearOrder}
                        className="text-[12px] font-bold text-[#991B1B] hover:underline cursor-pointer"
                      >
                        Yes, clear
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="text-[12px] font-bold text-[#52677B] hover:text-[#071D3D] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </aside>
        </div>
      </section>

      {/* Accessible Option Dialog */}
      {activeProduct && formState && (
        <div
          className="fixed inset-0 z-50 bg-[#071D3D]/65 flex items-center justify-center p-4 overflow-y-auto"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDialog();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="print-dialog-heading"
            className="w-full max-w-[580px] bg-white border border-[#DCE5EE] rounded-[4px] my-8 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#DCE5EE]">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#0C65B5] mb-1">
                  {activeProduct.kicker}
                </p>
                <h2
                  id="print-dialog-heading"
                  ref={dialogHeadingRef}
                  tabIndex={-1}
                  className="text-[24px] font-bold text-[#071D3D] outline-none"
                >
                  {activeProduct.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={closeDialog}
                className="w-9 h-9 inline-flex items-center justify-center text-[#071D3D] hover:bg-[#EEF5F9] rounded-[4px] cursor-pointer shrink-0"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveLine} noValidate className="p-6 space-y-5">
              {/* Size selector */}
              <div>
                <label
                  htmlFor="print-field-size"
                  className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                >
                  Size
                </label>
                <select
                  id="print-field-size"
                  value={formState.presetSize}
                  onChange={(e) => {
                    setFormState({ ...formState, presetSize: e.target.value });
                    setErrors((prev) => ({ ...prev, size: '', width: '', height: '' }));
                  }}
                  className="w-full h-[44px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                >
                  {activeProduct.sizeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors.size && (
                  <p role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1.5">
                    {errors.size}
                  </p>
                )}
              </div>

              {/* Conditional custom dimensions (never rendered for retractable banners) */}
              {activeProduct.allowsCustomSize && formState.presetSize === 'Custom size' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#EEF5F9] border border-[#DCE5EE] p-4 rounded-[4px]">
                  <div>
                    <label
                      htmlFor="print-field-width"
                      className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                    >
                      Custom width ({activeProduct.unit})
                    </label>
                    <input
                      id="print-field-width"
                      type="number"
                      step="any"
                      min="0.1"
                      inputMode="decimal"
                      value={formState.customWidth}
                      onChange={(e) => {
                        setFormState({ ...formState, customWidth: e.target.value });
                        setErrors((prev) => ({ ...prev, width: '' }));
                      }}
                      aria-invalid={Boolean(errors.width)}
                      aria-describedby={errors.width ? 'print-err-width' : undefined}
                      className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                    />
                    {errors.width && (
                      <p id="print-err-width" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                        {errors.width}
                      </p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="print-field-height"
                      className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                    >
                      Custom height ({activeProduct.unit})
                    </label>
                    <input
                      id="print-field-height"
                      type="number"
                      step="any"
                      min="0.1"
                      inputMode="decimal"
                      value={formState.customHeight}
                      onChange={(e) => {
                        setFormState({ ...formState, customHeight: e.target.value });
                        setErrors((prev) => ({ ...prev, height: '' }));
                      }}
                      aria-invalid={Boolean(errors.height)}
                      aria-describedby={errors.height ? 'print-err-height' : undefined}
                      className="w-full h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                    />
                    {errors.height && (
                      <p id="print-err-height" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                        {errors.height}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Product-specific verbatim select fields */}
              {activeProduct.selectFields.map((field) => (
                <div key={field.key}>
                  <label
                    htmlFor={`print-field-${field.key}`}
                    className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                  >
                    {field.label}
                  </label>
                  <select
                    id={`print-field-${field.key}`}
                    value={formState.options[field.key] ?? field.defaultValue}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        options: { ...formState.options, [field.key]: e.target.value },
                      })
                    }
                    className="w-full h-[44px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              ))}

              {/* Quantity */}
              <div>
                <label
                  htmlFor="print-field-quantity"
                  className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                >
                  Quantity
                  {activeProduct.quantityHint && (
                    <span className="font-normal text-[#52677B]">
                      {' '}
                      — {activeProduct.quantityHint}
                    </span>
                  )}
                </label>
                <input
                  id="print-field-quantity"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={formState.quantity}
                  onChange={(e) => {
                    setFormState({ ...formState, quantity: e.target.value });
                    setErrors((prev) => ({ ...prev, quantity: '' }));
                  }}
                  aria-invalid={Boolean(errors.quantity)}
                  aria-describedby={errors.quantity ? 'print-err-quantity' : undefined}
                  className="w-full max-w-[160px] h-[42px] px-3 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                />
                {errors.quantity && (
                  <p id="print-err-quantity" role="alert" className="text-[12px] font-bold text-[#991B1B] mt-1">
                    {errors.quantity}
                  </p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label
                  htmlFor="print-field-notes"
                  className="block text-[13px] font-bold text-[#071D3D] mb-1.5"
                >
                  Notes <span className="font-normal text-[#52677B]">(optional)</span>
                </label>
                <textarea
                  id="print-field-notes"
                  rows={3}
                  value={formState.notes}
                  onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                  placeholder="Hanging method, pole pockets, stand model, vehicle area, or artwork notes."
                  className="w-full px-3 py-2.5 border border-[#CBD5E1] rounded-[4px] text-[14px] text-[#071D3D] bg-white focus:border-[#0C65B5]"
                />
              </div>

              {/* Verbatim product note */}
              <p className="text-[13px] leading-[1.55] text-[#52677B] bg-[#EEF5F9] border-l-2 border-[#0C65B5] pl-3.5 py-2.5">
                {activeProduct.note}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#DCE5EE]">
                <button
                  type="button"
                  onClick={closeDialog}
                  className="h-[44px] px-5 border border-[#CBD5E1] rounded-[5px] text-[13px] font-bold text-[#071D3D] hover:bg-[#EEF5F9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-[44px] px-6 bg-[#0C65B5] hover:bg-[#095294] text-white rounded-[5px] text-[13px] font-bold cursor-pointer"
                >
                  {editingLineId ? 'Save changes' : 'Add to print order'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <FinalCtaStrip
        eyebrow="ITEMIZED FOR YOUR QUOTE"
        heading="Pricing confirmed by quote."
        description="Ready with your print selections, or need a custom banner, menu, or backdrop brief?"
        ctaLabel="Continue to quote"
        ctaHref="/quote?service=large-format-printing"
      />
    </main>
  );
}
