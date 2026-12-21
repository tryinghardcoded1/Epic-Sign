import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { SERVICES_DATA } from '../data/servicesData';
import { resolveAsset } from '../data/assets';
import type { ServiceRecord } from '../types/site';
import { SiteLink } from '../components/RouterContext';
import { FaqDisclosureList, FinalCtaStrip } from '../components/SharedSections';

export function ServicesIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal max-w-[780px] ml-auto mr-auto lg:ml-[max(0px,calc((100%-1236px)/2))]">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            EPIC SERVICES
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[54px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] mb-6">
            A complete picture
            <br />
            of your brand.
          </h1>
          <div className="space-y-4 text-[16px] leading-[1.65] text-[#52677B]">
            <p>
              Start with the space, surface, or vehicle you want to transform. Each service has its
              own options, planning details, and path to a useful quote.
            </p>
            <p>
              Choose by the surface first: a building façade, a glass pane, a vehicle, an interior
              wall, or a printed display. Then compare how much information it needs to carry, where
              it will be viewed, and whether lighting, privacy, or temporary use affects the format.
            </p>
            <p>
              Our service pages explain construction choices, common project directions, design
              considerations, quote requirements, and the process from brief to finished piece. If
              several surfaces are part of one opening or rebrand, include them in the same request
              so the artwork and production scope can be reviewed together.
            </p>
          </div>
        </div>
      </section>

      {/* Text-only 8-service index matching reference */}
      <section className="bg-white py-16 lg:py-20">
        <div className="epic-container">
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 gap-x-14 border-t border-[#DCE5EE]">
            {SERVICES_DATA.map((service, idx) => (
              <SiteLink
                key={service.slug}
                href={service.path}
                className="motion-service-row group py-8 border-b border-[#DCE5EE] hover:border-[#0C65B5] flex items-start justify-between gap-6"
              >
                <div className="flex items-start gap-6">
                  <span className="text-[13px] font-bold text-[#0C65B5] pt-1 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h2 className="text-[22px] font-bold leading-[1.1] tracking-[-0.025em] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-2">
                      {service.name}
                    </h2>
                    <p className="text-[15px] text-[#52677B] leading-[1.55]">
                      {service.shortDesc}
                    </p>
                  </div>
                </div>
                <ArrowUpRight size={18} className="shrink-0 text-[#0C65B5] mt-1" aria-hidden="true" />
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      {/* Coordinated package & products callouts */}
      <section className="bg-[#EEF5F9] border-t border-[#DCE5EE] py-16 lg:py-20">
        <div className="epic-container motion-stagger grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                BETTER TOGETHER
              </p>
              <h2 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#071D3D] mb-3">
                Opening a business?
                <br />
                Think beyond one sign.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#52677B]">
                Bring your storefront sign, awning, window graphics, interior logo, and print into
                the same visual direction. A coordinated project keeps the message consistent from
                the sidewalk to the counter.
              </p>
            </div>
            <SiteLink
              href="/quote?service=custom-signs-graphics"
              className="inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
            >
              Plan a project package →
            </SiteLink>
          </div>

          <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                ALREADY KNOW THE ITEM?
              </p>
              <h2 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] text-[#071D3D] mb-3">
                Explore specific products.
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#52677B] mb-4">
                Find focused information for light boxes, blade signs, awning recovery, frosted
                film, and commercial lettering.
              </p>
              <SiteLink
                href="/products"
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
              >
                Browse product details →
              </SiteLink>
            </div>
            <div className="border-t border-[#DCE5EE] pt-5">
              <p className="text-[15px] font-bold text-[#071D3D] mb-1">
                Plan around your business
              </p>
              <p className="text-[14px] text-[#52677B] mb-2">
                Combine the services that belong in a deli, restaurant, salon, contractor, church,
                or office project.
              </p>
              <SiteLink
                href="/industries"
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
              >
                Explore signs by industry →
              </SiteLink>
            </div>
          </div>
        </div>
      </section>

      <FinalCtaStrip />
    </main>
  );
}

export function ServiceDetailPage({ service }: { service: ServiceRecord }) {
  const quoteHref = `/quote?service=${service.slug}`;

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {/* Hero */}
      <section className="bg-white pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="epic-container">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
            <SiteLink href="/services" className="hover:text-[#0C65B5]">
              Services
            </SiteLink>
            <span className="mx-2">/</span>
            <span className="text-[#071D3D] font-bold">{service.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                {service.eyebrow}
              </p>
              <h1 className="font-extrabold text-[36px] sm:text-[46px] lg:text-[50px] leading-[1.04] tracking-[-0.04em] text-[#071D3D] mb-5">
                {service.heroTitle}
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#52677B] mb-8">{service.heroLead}</p>

              <SiteLink
                href={quoteHref}
                className="motion-btn-primary inline-flex items-center justify-center gap-3 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold px-6 h-[50px] rounded-[5px] mb-5"
              >
                Request a project quote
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
                      src={resolveAsset(service.heroImage.src)}
                      alt={service.heroImage.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-[12px] text-[#52677B]">
                  {service.heroImageCaption}
                </figcaption>
              </figure>
            </div>
          </div>

          {service.printShopCallout && (
            <div className="motion-reveal mt-10 p-6 bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="text-[15px] font-bold text-[#071D3D]">
                {service.printShopCallout.text}
              </p>
              <SiteLink
                href={service.printShopCallout.href}
                className="inline-flex items-center gap-2 bg-[#071D3D] hover:bg-[#0C65B5] text-white text-[13px] font-bold px-5 h-[42px] rounded-[4px] whitespace-nowrap shrink-0"
              >
                {service.printShopCallout.linkLabel}
                <ArrowRight size={14} aria-hidden="true" />
              </SiteLink>
            </div>
          )}
        </div>
      </section>

      {/* In-page Section Navigation */}
      <nav
        aria-label="Page sections"
        className="w-full bg-[#EEF5F9] border-t border-b border-[#DCE5EE] sticky top-0 z-30"
      >
        <div className="epic-container flex items-center gap-6 overflow-x-auto py-3.5 text-[13px] font-bold text-[#071D3D]">
          <SiteLink href={`${service.path}#overview`} className="whitespace-nowrap hover:text-[#0C65B5]">
            Overview
          </SiteLink>
          <SiteLink href={`${service.path}#options`} className="whitespace-nowrap hover:text-[#0C65B5]">
            Options
          </SiteLink>
          <SiteLink href={`${service.path}#materials`} className="whitespace-nowrap hover:text-[#0C65B5]">
            Materials
          </SiteLink>
          <SiteLink href={`${service.path}#process`} className="whitespace-nowrap hover:text-[#0C65B5]">
            Process
          </SiteLink>
          <SiteLink href={`${service.path}#plan`} className="whitespace-nowrap hover:text-[#0C65B5]">
            Quote details
          </SiteLink>
          <SiteLink href={`${service.path}#questions`} className="whitespace-nowrap hover:text-[#0C65B5]">
            FAQs
          </SiteLink>
        </div>
      </nav>

      {/* Overview */}
      <section id="overview" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              UNDERSTAND THE PROJECT
            </p>
            <h2 className="text-[30px] lg:text-[36px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D]">
              {service.overviewTitle}
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5 text-[16px] leading-[1.68] text-[#52677B] motion-reveal">
            {service.overviewParagraphs.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
          </div>
        </div>
      </section>

      {/* Options */}
      <section id="options" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              FIND YOUR DIRECTION
            </p>
            <h2 className="text-[30px] lg:text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D] mb-3">
              {service.optionsTitle}
            </h2>
            <p className="text-[15px] text-[#52677B] mb-10">
              Choose a starting point. We’ll refine the material, layout, and scope around your actual
              project.
            </p>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 gap-6">
            {service.options.map((opt) => (
              <div
                key={opt.number}
                className="bg-white border border-[#DCE5EE] rounded-[4px] p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <p className="text-[12px] font-bold text-[#0C65B5] mb-3 tabular-nums">
                    {opt.number}
                  </p>
                  <h3 className="text-[21px] font-bold text-[#071D3D] mb-2">{opt.title}</h3>
                  <p className="text-[15px] leading-[1.6] text-[#52677B]">{opt.description}</p>
                </div>
                <SiteLink
                  href={quoteHref}
                  className="inline-flex items-center gap-2 text-[13px] font-bold text-[#0C65B5] hover:underline"
                >
                  Discuss this option
                  <ArrowRight size={14} aria-hidden="true" />
                </SiteLink>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Materials Table */}
      <section id="materials" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              COMPARE THE CONSTRUCTION
            </p>
            <h2 className="text-[30px] lg:text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D] mb-3">
              Materials, finishes, and fit.
            </h2>
            <p className="text-[15px] text-[#52677B] mb-8">
              The right specification connects the design to the surface, use, and finished appearance.
            </p>
          </div>

          <div className="motion-reveal overflow-x-auto border border-[#DCE5EE] rounded-[4px]">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <caption className="sr-only">{service.tableCaption}</caption>
              <thead className="bg-[#EEF5F9] border-b border-[#DCE5EE]">
                <tr>
                  <th className="py-3.5 px-5 text-[12px] font-bold uppercase tracking-[0.05em] text-[#071D3D]">
                    Material or construction
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-bold uppercase tracking-[0.05em] text-[#071D3D]">
                    What it can suit
                  </th>
                  <th className="py-3.5 px-5 text-[12px] font-bold uppercase tracking-[0.05em] text-[#071D3D]">
                    What to review
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE5EE] text-[14px] leading-[1.55]">
                {service.materials.map((row) => (
                  <tr key={row.material} className="align-top">
                    <td className="py-4 px-5 font-bold text-[#071D3D]">{row.material}</td>
                    <td className="py-4 px-5 text-[#52677B]">{row.suits}</td>
                    <td className="py-4 px-5 text-[#52677B]">{row.review}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Design with a purpose */}
          <div className="mt-16 pt-12 border-t border-[#DCE5EE] grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                DESIGN WITH A PURPOSE
              </p>
              <h3 className="text-[26px] font-bold leading-[1.15] text-[#071D3D]">
                {service.designTitle}
              </h3>
            </div>
            <div className="lg:col-span-8 space-y-4 text-[16px] leading-[1.68] text-[#52677B] motion-reveal">
              {service.designParagraphs.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
          </div>

          {/* Common project directions */}
          <div className="mt-16 pt-12 border-t border-[#DCE5EE]">
            <div className="motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                COMMON PROJECT DIRECTIONS
              </p>
              <h3 className="text-[26px] font-bold text-[#071D3D] mb-8">Where this work fits.</h3>
            </div>
            <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-8">
              {service.directions.map((dir) => (
                <div key={dir.title} className="border-t-2 border-[#071D3D] pt-4">
                  <h4 className="text-[18px] font-bold text-[#071D3D] mb-2">{dir.title}</h4>
                  <p className="text-[14px] leading-[1.6] text-[#52677B]">{dir.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Process */}
      <section id="process" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              FROM BRIEF TO FINISHED PIECE
            </p>
            <h2 className="text-[30px] lg:text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D] mb-3">
              The project process.
            </h2>
            <p className="text-[15px] text-[#52677B] mb-10">
              A clear scope keeps design, production, and the handoff connected.
            </p>
          </div>
          <div className="motion-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {service.process.map((step) => (
              <div key={step.number} className="border-t-2 border-[#0C65B5] pt-4">
                <p className="text-[12px] font-bold text-[#0C65B5] mb-2 tabular-nums">
                  {step.number}
                </p>
                <h3 className="text-[18px] font-bold text-[#071D3D] mb-2">{step.title}</h3>
                <p className="text-[14px] leading-[1.6] text-[#52677B]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote Details */}
      <section id="plan" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              A BETTER BRIEF. A BETTER QUOTE.
            </p>
            <h2 className="text-[30px] lg:text-[38px] font-bold leading-[1.08] tracking-[-0.03em] text-[#071D3D] mb-4">
              A little preparation
              <br />
              goes a long way.
            </h2>
            <p className="text-[15px] leading-[1.65] text-[#52677B] mb-3">
              Exact measurements can follow. Photos and approximate dimensions help us start with
              the right questions.
            </p>
            <p className="text-[15px] leading-[1.65] text-[#52677B] mb-7">
              The final price reflects the selected format and the actual scope. Tell us what needs
              to be designed, produced, removed, delivered, or installed so those decisions can be
              reviewed together.
            </p>
            <SiteLink
              href={quoteHref}
              className="motion-btn-primary inline-flex items-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold px-6 h-[48px] rounded-[5px]"
            >
              Start a service-specific brief
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
          <div className="lg:col-span-7 motion-stagger grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="border border-[#DCE5EE] bg-[#EEF5F9]/50 rounded-[4px] p-6">
              <h3 className="text-[16px] font-bold text-[#071D3D] mb-4">What to send</h3>
              <ul className="space-y-3 text-[14px] leading-[1.55] text-[#52677B] list-disc pl-4">
                {service.whatToSend.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="border border-[#DCE5EE] bg-[#EEF5F9]/50 rounded-[4px] p-6">
              <h3 className="text-[16px] font-bold text-[#071D3D] mb-4">What affects the price</h3>
              <ul className="space-y-3 text-[14px] leading-[1.55] text-[#52677B] list-disc pl-4">
                {service.priceFactors.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="questions" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              BEFORE YOU GET STARTED
            </p>
            <h2 className="text-[28px] lg:text-[34px] font-bold leading-[1.1] tracking-[-0.03em] text-[#071D3D] whitespace-pre-line">
              {service.faqTitle}
            </h2>
          </div>
          <div className="lg:col-span-8 motion-reveal bg-white border border-[#DCE5EE] rounded-[4px] px-6 sm:px-8">
            <FaqDisclosureList items={service.faqs} idPrefix={`srv-${service.slug}`} />
          </div>
        </div>
      </section>

      {/* Related Projects & Next Links */}
      <section className="bg-white py-16 lg:py-20">
        <div className="epic-container space-y-14">
          <div>
            <div className="motion-reveal flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <h2 className="text-[28px] font-bold text-[#071D3D]">Explore the possibilities.</h2>
              <SiteLink
                href={`/portfolio?category=${service.slug}`}
                className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
              >
                View related work
                <ArrowRight size={15} aria-hidden="true" />
              </SiteLink>
            </div>
            <div className="motion-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {service.relatedProjects.map((proj) => (
                <SiteLink
                  key={proj.projectId}
                  href={`/portfolio?project=${proj.projectId}`}
                  className="motion-card group border border-[#DCE5EE] rounded-[4px] overflow-hidden bg-white"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF5F9]">
                    <div className="motion-media-scale w-full h-full">
                      <img
                        src={resolveAsset(proj.image.src)}
                        alt={proj.image.alt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-[16px] font-bold text-[#071D3D] group-hover:text-[#0C65B5]">
                      {proj.label}
                    </h3>
                    <p className="text-[12px] text-[#52677B] mt-0.5">{proj.subtitle}</p>
                  </div>
                </SiteLink>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#DCE5EE] pt-12">
            <div className="lg:col-span-5 bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                A USEFUL NEXT READ
              </p>
              <h3 className="text-[20px] font-bold text-[#071D3D] mb-2">
                {service.guideCard.title}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#52677B] mb-4">
                {service.guideCard.description}
              </p>
              <SiteLink
                href={service.guideCard.href}
                className="inline-flex items-center gap-2 text-[14px] font-bold text-[#0C65B5] hover:underline"
              >
                Read the planning guide
                <ArrowRight size={14} aria-hidden="true" />
              </SiteLink>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
                  Related services
                </h3>
                <ul className="space-y-2 text-[14px] font-bold text-[#071D3D]">
                  {service.relatedServices.map((link) => (
                    <li key={link.href}>
                      <SiteLink href={link.href} className="hover:text-[#0C65B5]">
                        {link.label}
                      </SiteLink>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
                  Explore your service area
                </h3>
                <ul className="space-y-2 text-[14px] font-bold text-[#0C65B5]">
                  <li><SiteLink href="/service-area/new-york-city" className="hover:underline">New York City →</SiteLink></li>
                  <li><SiteLink href="/service-area/long-island" className="hover:underline">Long Island →</SiteLink></li>
                  <li><SiteLink href="/service-area/central-new-jersey" className="hover:underline">Central New Jersey →</SiteLink></li>
                </ul>
              </div>
              <div>
                <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
                  Explore the specific items
                </h3>
                <ul className="space-y-2 text-[14px] font-bold text-[#0C65B5]">
                  {service.productLinks.map((link) => (
                    <li key={link.href}>
                      <SiteLink href={link.href} className="hover:underline">
                        {link.label} →
                      </SiteLink>
                    </li>
                  ))}
                  <li><SiteLink href="/industries" className="hover:underline">Signs by industry →</SiteLink></li>
                  <li><SiteLink href="/case-studies" className="hover:underline">Photo case studies →</SiteLink></li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FinalCtaStrip heading={`Let’s plan your ${service.name.toLowerCase()}.`} ctaHref={quoteHref} />
    </main>
  );
}
