import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PRODUCTS_DATA, SERVICE_AREAS_DATA } from '../data/productsAndAreasData';
import { resolveAsset } from '../data/assets';
import type { ProductRecord, ServiceAreaRecord } from '../types/site';
import { SiteLink } from '../components/RouterContext';
import { FaqDisclosureList, FinalCtaStrip } from '../components/SharedSections';

export function ProductsIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            FIND THE RIGHT PRODUCT
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[54px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] mb-5">
            Specific products.
            <br />
            Useful details.
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[620px]">
            Already know the type of sign or graphic you need? Explore the construction, design
            decisions, and project information for these common requests.
          </p>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="epic-container motion-stagger border-t border-[#DCE5EE] divide-y divide-[#DCE5EE]">
          {PRODUCTS_DATA.map((product, idx) => (
            <div
              key={product.slug}
              className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
            >
              <div className="md:col-span-1 text-[13px] font-bold text-[#0C65B5] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="md:col-span-7">
                <SiteLink href={product.path} className="group block">
                  <h2 className="text-[24px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-1.5">
                    {product.name}
                  </h2>
                </SiteLink>
                <p className="text-[15px] text-[#52677B]">{product.shortDesc}</p>
              </div>
              <div className="md:col-span-4 flex flex-wrap md:justify-end items-center gap-5">
                <SiteLink
                  href={product.path}
                  className="text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5]"
                >
                  Explore product
                </SiteLink>
                <SiteLink
                  href={`/quote?product=${product.slug}`}
                  className="text-[14px] font-bold text-[#0C65B5] hover:underline"
                >
                  Start a quote →
                </SiteLink>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-[#DCE5EE] py-16">
        <div className="epic-container motion-reveal flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="max-w-[580px]">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              A WIDER PROJECT?
            </p>
            <h2 className="text-[30px] font-bold leading-[1.1] text-[#071D3D] mb-3">
              Compare services
              <br />
              or plan by industry.
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#52677B]">
              A product may be one part of a complete storefront, vehicle, or interior package.
              Browse the service pages for broader options, or start with the needs of your business
              type.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 shrink-0">
            <SiteLink href="/services" className="text-[14px] font-bold text-[#0C65B5] hover:underline">
              All services →
            </SiteLink>
            <SiteLink href="/industries" className="text-[14px] font-bold text-[#0C65B5] hover:underline">
              Signs by industry →
            </SiteLink>
          </div>
        </div>
      </section>

      <FinalCtaStrip />
    </main>
  );
}

export function ProductDetailPage({ product }: { product: ProductRecord }) {
  const quoteHref = `/quote?product=${product.slug}`;

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="epic-container">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
            <SiteLink href="/products" className="hover:text-[#0C65B5]">
              Products
            </SiteLink>
            <span className="mx-2">/</span>
            <span className="text-[#071D3D] font-bold">{product.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                {product.categoryLabel}
              </p>
              <h1 className="font-extrabold text-[36px] sm:text-[46px] lg:text-[50px] leading-[1.04] tracking-[-0.04em] text-[#071D3D] mb-5">
                {product.heroTitle}
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#52677B] mb-8">{product.heroLead}</p>
              <SiteLink
                href={quoteHref}
                className="motion-btn-primary inline-flex items-center justify-center gap-3 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold px-6 h-[50px] rounded-[5px] mb-5"
              >
                Request this product
                <ArrowUpRight size={16} aria-hidden="true" />
              </SiteLink>
              <p className="text-[13px] font-bold text-[#52677B]">
                Brooklyn based · NYC · Long Island · Central NJ
              </p>
            </div>
            <div className="lg:col-span-6 motion-reveal">
              <figure>
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[4px] border border-[#DCE5EE] bg-[#EEF5F9]">
                  <div className="motion-media-scale w-full h-full">
                    <img
                      src={resolveAsset(product.heroImage.src)}
                      alt={product.heroImage.alt}
                      className="w-full h-full object-contain bg-[#EEF5F9]"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-[12px] text-[#52677B]">
                  {product.heroImageCaption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Page sections" className="w-full bg-[#EEF5F9] border-t border-b border-[#DCE5EE] sticky top-0 z-30">
        <div className="epic-container flex items-center gap-6 overflow-x-auto py-3.5 text-[13px] font-bold text-[#071D3D]">
          <SiteLink href={`${product.path}#overview`} className="whitespace-nowrap hover:text-[#0C65B5]">Overview</SiteLink>
          <SiteLink href={`${product.path}#options`} className="whitespace-nowrap hover:text-[#0C65B5]">Options</SiteLink>
          <SiteLink href={`${product.path}#planning`} className="whitespace-nowrap hover:text-[#0C65B5]">Planning</SiteLink>
          <SiteLink href={`${product.path}#questions`} className="whitespace-nowrap hover:text-[#0C65B5]">FAQs</SiteLink>
        </div>
      </nav>

      <section id="overview" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              UNDERSTAND THE PRODUCT
            </p>
            <h2 className="text-[30px] font-bold leading-[1.1] text-[#071D3D]">
              What to consider
              <br />
              before you order.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5 text-[16px] leading-[1.68] text-[#52677B] motion-reveal">
            {product.overviewParagraphs.map((para) => (
              <p key={para.slice(0, 30)}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <section id="options" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              CHOOSE A STARTING POINT
            </p>
            <h2 className="text-[30px] font-bold text-[#071D3D] mb-8">{product.optionsTitle}</h2>
          </div>
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-6">
            {product.options.map((opt) => (
              <div key={opt.title} className="bg-white border border-[#DCE5EE] rounded-[4px] p-7">
                <h3 className="text-[19px] font-bold text-[#071D3D] mb-2">{opt.title}</h3>
                <p className="text-[15px] leading-[1.6] text-[#52677B]">{opt.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-[#DCE5EE] grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                DESIGN AND READABILITY
              </p>
              <h3 className="text-[24px] font-bold leading-[1.15] text-[#071D3D]">
                Make the layout
                <br />
                fit the project.
              </h3>
            </div>
            <div className="lg:col-span-8 space-y-4 text-[16px] leading-[1.65] text-[#52677B] motion-reveal">
              {product.designParagraphs.map((para) => (
                <p key={para.slice(0, 30)}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="planning" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                A USEFUL PRODUCTION BRIEF
              </p>
              <h2 className="text-[30px] font-bold text-[#071D3D]">Plan the complete scope.</h2>
            </div>
            <div className="motion-stagger grid grid-cols-1 sm:grid-cols-3 gap-6">
              {product.planningBlocks.map((block) => (
                <div key={block.title} className="border-t-2 border-[#071D3D] pt-4">
                  <h3 className="text-[17px] font-bold text-[#071D3D] mb-2">{block.title}</h3>
                  <p className="text-[14px] leading-[1.6] text-[#52677B]">{block.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 motion-reveal bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-7">
            <h3 className="text-[18px] font-bold text-[#071D3D] mb-4">What to send</h3>
            <ul className="space-y-2.5 text-[14px] leading-[1.55] text-[#52677B] list-disc pl-4 mb-6">
              {product.whatToSend.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <SiteLink
              href={quoteHref}
              className="motion-btn-primary w-full inline-flex items-center justify-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold h-[46px] rounded-[5px]"
            >
              Start a product quote
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      <section id="questions" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              PRODUCT-SPECIFIC ANSWERS
            </p>
            <h2 className="text-[28px] lg:text-[34px] font-bold leading-[1.1] text-[#071D3D] whitespace-pre-line">
              {product.faqTitle}
            </h2>
          </div>
          <div className="lg:col-span-8 motion-reveal bg-white border border-[#DCE5EE] rounded-[4px] px-6 sm:px-8">
            <FaqDisclosureList items={product.faqs} idPrefix={`prd-${product.slug}`} />
          </div>
        </div>
      </section>

      {product.relatedProjects && (
        <section className="bg-white py-16 border-b border-[#DCE5EE]">
          <div className="epic-container">
            <div className="motion-reveal flex items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                  FROM THE EPIC PORTFOLIO
                </p>
                <h2 className="text-[26px] font-bold text-[#071D3D]">
                  Commercial lettering in the portfolio.
                </h2>
              </div>
              <SiteLink href="/portfolio?category=vehicle-wraps" className="text-[14px] font-bold text-[#0C65B5] hover:underline">
                Browse related work →
              </SiteLink>
            </div>
            <div className="motion-stagger grid grid-cols-1 sm:grid-cols-3 gap-6">
              {product.relatedProjects.map((proj) => (
                <SiteLink
                  key={proj.projectId}
                  href={`/portfolio?project=${proj.projectId}`}
                  className="motion-card group border border-[#DCE5EE] rounded-[4px] overflow-hidden"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF5F9]">
                    <div className="motion-media-scale w-full h-full">
                      <img src={resolveAsset(proj.image.src)} alt={proj.image.alt} className="w-full h-full object-cover" />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[16px] font-bold text-[#071D3D] group-hover:text-[#0C65B5]">{proj.label}</h3>
                    <p className="text-[12px] text-[#52677B]">{proj.subtitle}</p>
                  </div>
                </SiteLink>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-white py-14">
        <div className="epic-container grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              EXPLORE THE WIDER SERVICE
            </p>
            <h3 className="text-[20px] font-bold text-[#071D3D] mb-1">{product.parentService.name}</h3>
            <p className="text-[14px] text-[#52677B] mb-3">{product.parentService.description}</p>
            <SiteLink href={product.parentService.href} className="text-[14px] font-bold text-[#0C65B5] hover:underline">
              Compare the service options
            </SiteLink>
            {product.siblingProduct && (
              <div className="mt-3">
                <SiteLink href={product.siblingProduct.href} className="text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5]">
                  {product.siblingProduct.label} →
                </SiteLink>
              </div>
            )}
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
              Useful for these businesses
            </h3>
            <ul className="space-y-2 text-[14px] font-bold text-[#071D3D]">
              {product.industryLinks.map((link) => (
                <li key={link.href}>
                  <SiteLink href={link.href} className="hover:text-[#0C65B5]">{link.label}</SiteLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
              Service area
            </h3>
            <ul className="space-y-2 text-[14px] font-bold text-[#0C65B5]">
              <li><SiteLink href="/service-area/new-york-city" className="hover:underline">New York City →</SiteLink></li>
              <li><SiteLink href="/service-area/long-island" className="hover:underline">Long Island →</SiteLink></li>
              <li><SiteLink href="/service-area/central-new-jersey" className="hover:underline">Central New Jersey →</SiteLink></li>
            </ul>
          </div>
        </div>
      </section>

      <FinalCtaStrip
        eyebrow="YOUR NEXT PROJECT"
        heading={`Let’s plan your ${product.name.toLowerCase()}.`}
        description="Your product selection carries into the quote request."
        ctaHref={quoteHref}
      />
    </main>
  );
}

export function ServiceAreaIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            WHERE WE WORK
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[56px] leading-[1.02] tracking-[-0.04em] text-[#071D3D] mb-5">
            From Brooklyn
            <br />
            to your business.
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[640px]">
            Epic Signs &amp; Graphics serves projects across New York City, Long Island, and Central
            New Jersey. Share the location so we can review the production, delivery, and
            installation needs.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="epic-container motion-stagger divide-y divide-[#DCE5EE] border-t border-b border-[#DCE5EE]">
          {SERVICE_AREAS_DATA.map((area, idx) => (
            <SiteLink
              key={area.slug}
              href={area.path}
              className="motion-service-row group py-9 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-1 text-[13px] font-bold text-[#0C65B5] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="md:col-span-4">
                <h2 className="text-[26px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-1">
                  {area.name}
                </h2>
                <p className="text-[13px] font-bold text-[#52677B]">{area.subtitle}</p>
              </div>
              <div className="md:col-span-5 text-[15px] leading-[1.6] text-[#52677B]">
                {area.cardCopy}
              </div>
              <div className="md:col-span-2 md:text-right">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0C65B5] group-hover:underline">
                  Explore local project planning
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </SiteLink>
          ))}
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-[#DCE5EE] py-16">
        <div className="epic-container motion-reveal max-w-[760px] ml-auto mr-auto lg:ml-[max(0px,calc((100%-1236px)/2))]">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
            LOCATION SHAPES THE PLAN
          </p>
          <h2 className="text-[32px] font-bold leading-[1.1] text-[#071D3D] mb-4">
            Every site has its own details.
          </h2>
          <p className="text-[16px] leading-[1.65] text-[#52677B] mb-4">
            Access, mounting surfaces, electrical work, landlord requirements, and local approvals
            can all affect the scope. Include the address or neighborhood and a photo with your
            quote request.
          </p>
          <p className="text-[16px] leading-[1.65] text-[#52677B]">
            For print-only work, tell us whether you need pickup, delivery, or installation.
            Availability and the agreed scope are confirmed with the quote.
          </p>
        </div>
      </section>

      <FinalCtaStrip />
    </main>
  );
}

export function ServiceAreaDetailPage({ area }: { area: ServiceAreaRecord }) {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-10 pb-14 lg:pt-14 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
            <SiteLink href="/service-area" className="hover:text-[#0C65B5]">Service area</SiteLink>
            <span className="mx-2">/</span>
            <span className="text-[#071D3D] font-bold">{area.name}</span>
          </nav>

          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
            {area.eyebrow}
          </p>
          <h1 className="font-extrabold text-[36px] sm:text-[50px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] max-w-[820px] mb-5">
            {area.heroTitle}
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[680px] mb-8">
            {area.heroLead}
          </p>
          <div className="space-y-4 text-[16px] leading-[1.68] text-[#52677B] max-w-[760px]">
            {area.introParagraphs.map((para) => (
              <p key={para.slice(0, 30)}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-b border-[#DCE5EE] py-16">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              START WITH THE SURFACE
            </p>
            <h2 className="text-[30px] font-bold text-[#071D3D] mb-8">
              Plan your {area.name} project.
            </h2>
          </div>
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-6">
            {area.cards.map((card) => (
              <SiteLink
                key={card.title}
                href={card.href}
                className="motion-service-row group bg-white border border-[#DCE5EE] hover:border-[#0C65B5] rounded-[4px] p-7 flex flex-col justify-between gap-5"
              >
                <div>
                  <h3 className="text-[20px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-2">
                    {card.title}
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-[#52677B]">{card.description}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0C65B5]">
                  Explore this service
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-10 motion-reveal">
            {area.sections.map((sec) => (
              <div key={sec.title}>
                <h2 className="text-[24px] font-bold text-[#071D3D] mb-3">{sec.title}</h2>
                <div className="space-y-4 text-[16px] leading-[1.68] text-[#52677B]">
                  {sec.paragraphs.map((p) => (
                    <p key={p.slice(0, 30)}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5 motion-reveal">
            <div className="bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                A USEFUL LOCAL BRIEF
              </p>
              <h3 className="text-[22px] font-bold leading-[1.15] text-[#071D3D] mb-2">
                Send the location. Show the setting.
              </h3>
              <p className="text-[14px] text-[#52677B] mb-5">
                Photos, approximate dimensions, and the requested scope help us review the project
                in context.
              </p>
              <ul className="space-y-2.5 text-[14px] text-[#52677B] list-disc pl-4">
                {area.briefChecklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              LOCAL PROJECT QUESTIONS
            </p>
            <h2 className="text-[30px] font-bold text-[#071D3D]">Before you start.</h2>
          </div>
          <div className="lg:col-span-8 motion-reveal bg-white border border-[#DCE5EE] rounded-[4px] px-6 sm:px-8">
            <FaqDisclosureList items={area.faqs} idPrefix={`area-${area.slug}`} />
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="epic-container grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
              Also serving
            </h3>
            <div className="flex flex-wrap gap-6">
              {area.otherAreas.map((link) => (
                <SiteLink key={link.href} href={link.href} className="text-[15px] font-bold text-[#071D3D] hover:text-[#0C65B5]">
                  {link.label} →
                </SiteLink>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
              Plan a complete business package
            </h3>
            <ul className="space-y-2 text-[14px] font-bold text-[#0C65B5]">
              <li><SiteLink href="/industries" className="hover:underline">Explore signs by industry →</SiteLink></li>
              <li><SiteLink href="/case-studies" className="hover:underline">Read photo-led case studies →</SiteLink></li>
              <li><SiteLink href="/products" className="hover:underline">Compare specific products →</SiteLink></li>
            </ul>
          </div>
        </div>
      </section>

      <FinalCtaStrip heading={`Let’s plan your ${area.name} project.`} />
    </main>
  );
}
