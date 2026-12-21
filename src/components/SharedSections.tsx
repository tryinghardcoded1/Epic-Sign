import { useState } from 'react';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import type { FaqPair } from '../types/site';
import { SiteLink } from './RouterContext';

export function FinalCtaStrip({
  eyebrow = 'YOUR NEXT PROJECT STARTS HERE',
  heading = 'Let’s make your business stand out.',
  description = 'A few useful details are all we need to get started.',
  ctaLabel = 'Start your quote',
  ctaHref = '/quote',
}: {
  eyebrow?: string;
  heading?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <section className="w-full bg-white py-16 md:py-20 border-t border-[#DCE5EE]">
      <div className="epic-container flex flex-col md:flex-row md:items-center md:justify-between gap-8">
        <div className="motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
            {eyebrow}
          </p>
          <h2 className="text-[28px] md:text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D] mb-2">
            {heading}
          </h2>
          <p className="text-[15px] text-[#52677B]">{description}</p>
        </div>
        <div className="motion-reveal self-start md:self-auto">
          <SiteLink
            href={ctaHref}
            className="motion-btn-primary inline-flex items-center justify-center gap-3 bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold px-6 h-[48px] rounded-[5px] whitespace-nowrap shrink-0"
          >
            {ctaLabel}
            <ArrowUpRight size={15} aria-hidden="true" />
          </SiteLink>
        </div>
      </div>
    </section>
  );
}

/**
 * Accessible FAQ disclosure list — answers attached to each question once.
 * Standalone + / − icon is strictly a button control indicator.
 */
export function FaqDisclosureList({
  items,
  idPrefix = 'faq',
}: {
  items: FaqPair[];
  idPrefix?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y divide-[#DCE5EE] border-t border-b border-[#DCE5EE]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${idPrefix}-panel-${idx}`;
        const btnId = `${idPrefix}-btn-${idx}`;
        return (
          <div key={item.question}>
            <button
              id={btnId}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
              className="w-full py-5 flex items-center justify-between gap-6 text-left cursor-pointer group"
            >
              <span className="text-[16px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors">
                {item.question}
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 w-7 h-7 inline-flex items-center justify-center text-[#0C65B5]"
              >
                {isOpen ? <Minus size={18} /> : <Plus size={18} />}
              </span>
            </button>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className="pb-5 pr-8 text-[15px] leading-[1.65] text-[#52677B] max-w-[78ch]"
              >
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
