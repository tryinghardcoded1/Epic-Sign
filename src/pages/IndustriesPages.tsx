import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { INDUSTRIES_DATA } from '../data/industriesData';
import { resolveAsset } from '../data/assets';
import type { IndustryRecord } from '../types/site';
import { SiteLink } from '../components/RouterContext';
import { FaqDisclosureList, FinalCtaStrip } from '../components/SharedSections';

export function IndustriesIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            SIGNS BY INDUSTRY
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[54px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] mb-5">
            Your business.
            <br />
            A complete picture.
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[640px]">
            Start with the way your business works. These pages connect the signs, graphics, and
            print pieces that can belong in one coordinated project.
          </p>
        </div>
      </section>

      <section className="bg-[#EEF5F9] py-16">
        <div className="epic-container motion-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {INDUSTRIES_DATA.map((ind) => (
            <article
              key={ind.slug}
              className="motion-card bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col"
            >
              <SiteLink href={ind.path} className="block aspect-[4/3] w-full overflow-hidden bg-[#DCE5EE]">
                <div className="motion-media-scale w-full h-full">
                  <img
                    src={resolveAsset(ind.cardImage.src)}
                    alt={ind.cardImage.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </SiteLink>
              <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-2">
                    {ind.cardBadge}
                  </p>
                  <SiteLink href={ind.path}>
                    <h2 className="text-[21px] font-bold text-[#071D3D] hover:text-[#0C65B5] mb-2">
                      {ind.name}
                    </h2>
                  </SiteLink>
                  <p className="text-[15px] text-[#52677B]">{ind.shortDesc}</p>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[#DCE5EE] pt-4 text-[13px] font-bold">
                  <SiteLink href={ind.path} className="text-[#071D3D] hover:text-[#0C65B5]">
                    Explore the package
                  </SiteLink>
                  <SiteLink href={`/quote?industry=${ind.slug}`} className="text-[#0C65B5] hover:underline">
                    Plan a project →
                  </SiteLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <FinalCtaStrip heading="Let’s bring the whole project together." />
    </main>
  );
}

export function IndustryDetailPage({ industry }: { industry: IndustryRecord }) {
  const quoteHref = `/quote?industry=${industry.slug}`;

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="epic-container">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
            <SiteLink href="/industries" className="hover:text-[#0C65B5]">Signs by industry</SiteLink>
            <span className="mx-2">/</span>
            <span className="text-[#071D3D] font-bold">{industry.name}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
                A COORDINATED BUSINESS PACKAGE
              </p>
              <h1 className="font-extrabold text-[36px] sm:text-[46px] leading-[1.04] tracking-[-0.04em] text-[#071D3D] mb-5">
                {industry.heroTitle}
              </h1>
              <p className="text-[17px] leading-[1.6] text-[#52677B] mb-8">{industry.heroLead}</p>
              <SiteLink
                href={quoteHref}
                className="motion-btn-primary inline-flex items-center gap-3 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold px-6 h-[50px] rounded-[5px] mb-5"
              >
                Plan an industry package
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
                      src={resolveAsset(industry.heroImage.src)}
                      alt={industry.heroImage.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-2.5 text-[12px] text-[#52677B]">
                  {industry.heroImageCaption}
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      <nav aria-label="Page sections" className="w-full bg-[#EEF5F9] border-t border-b border-[#DCE5EE] sticky top-0 z-30">
        <div className="epic-container flex items-center gap-6 overflow-x-auto py-3.5 text-[13px] font-bold text-[#071D3D]">
          <SiteLink href={`${industry.path}#overview`} className="whitespace-nowrap hover:text-[#0C65B5]">Overview</SiteLink>
          <SiteLink href={`${industry.path}#package`} className="whitespace-nowrap hover:text-[#0C65B5]">The package</SiteLink>
          <SiteLink href={`${industry.path}#planning`} className="whitespace-nowrap hover:text-[#0C65B5]">Planning</SiteLink>
          <SiteLink href={`${industry.path}#questions`} className="whitespace-nowrap hover:text-[#0C65B5]">FAQs</SiteLink>
          {industry.caseStudies && (
            <SiteLink href={`${industry.path}#examples`} className="whitespace-nowrap hover:text-[#0C65B5]">Photo case studies</SiteLink>
          )}
        </div>
      </nav>

      <section id="overview" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              BUILD AROUND THE BUSINESS
            </p>
            <h2 className="text-[30px] font-bold leading-[1.1] text-[#071D3D]">
              One direction.
              <br />
              Several useful surfaces.
            </h2>
          </div>
          <div className="lg:col-span-8 space-y-5 text-[16px] leading-[1.68] text-[#52677B] motion-reveal">
            {industry.overviewParagraphs.map((p) => (
              <p key={p.slice(0, 30)}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <section id="package" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              CHOOSE THE PIECES YOU NEED
            </p>
            <h2 className="text-[30px] font-bold text-[#071D3D] mb-2">The project package.</h2>
            <p className="text-[15px] text-[#52677B] mb-8">
              Each item has its own dimensions, artwork, and production requirements. Include the
              complete list in your brief.
            </p>
          </div>
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 gap-6">
            {industry.packageItems.map((item) => (
              <div
                key={item.number}
                className="bg-white border border-[#DCE5EE] rounded-[4px] p-7 flex flex-col justify-between gap-6"
              >
                <div>
                  <p className="text-[12px] font-bold text-[#0C65B5] mb-2 tabular-nums">
                    {item.number}
                  </p>
                  <h3 className="text-[20px] font-bold text-[#071D3D] mb-2">{item.title}</h3>
                  <p className="text-[15px] leading-[1.6] text-[#52677B]">{item.description}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#DCE5EE] pt-4 text-[13px] font-bold">
                  <SiteLink href={item.exploreHref} className="text-[#071D3D] hover:text-[#0C65B5]">
                    {item.exploreLabel}
                  </SiteLink>
                  <SiteLink href={item.quoteHref} className="text-[#0C65B5] hover:underline">
                    Quote this part →
                  </SiteLink>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="planning" className="bg-white py-16 lg:py-20 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-6">
            <div className="motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                DECISIONS THAT SHAPE THE RESULT
              </p>
              <h2 className="text-[30px] font-bold leading-[1.1] text-[#071D3D]">
                Plan the message and the setting.
              </h2>
            </div>
            <div className="motion-stagger grid grid-cols-1 sm:grid-cols-3 gap-6">
              {industry.planningPoints.map((pt) => (
                <div key={pt.title} className="border-t-2 border-[#071D3D] pt-4">
                  <h3 className="text-[17px] font-bold text-[#071D3D] mb-2">{pt.title}</h3>
                  <p className="text-[14px] leading-[1.6] text-[#52677B]">{pt.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 motion-reveal bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-7">
            <h3 className="text-[18px] font-bold text-[#071D3D] mb-4">What to collect</h3>
            <ul className="space-y-2.5 text-[14px] text-[#52677B] list-disc pl-4 mb-6">
              {industry.whatToCollect.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <SiteLink
              href={quoteHref}
              className="motion-btn-primary w-full inline-flex items-center justify-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold h-[46px] rounded-[5px]"
            >
              Start your package brief
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      <section id="questions" className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16 scroll-mt-14">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              INDUSTRY-SPECIFIC ANSWERS
            </p>
            <h2 className="text-[30px] font-bold leading-[1.1] text-[#071D3D]">
              Questions before
              <br />
              the first proof.
            </h2>
          </div>
          <div className="lg:col-span-8 motion-reveal bg-white border border-[#DCE5EE] rounded-[4px] px-6 sm:px-8">
            <FaqDisclosureList items={industry.faqs} idPrefix={`ind-${industry.slug}`} />
          </div>
        </div>
      </section>

      {(industry.caseStudies || industry.relatedPortfolio) && (
        <section id="examples" className="bg-white py-16 border-b border-[#DCE5EE] scroll-mt-14">
          <div className="epic-container space-y-12">
            {industry.caseStudies && (
              <div>
                <div className="motion-reveal flex items-end justify-between gap-4 mb-8">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                      FROM THE ORIGINAL PORTFOLIO
                    </p>
                    <h2 className="text-[28px] font-bold text-[#071D3D]">Photo-led case studies.</h2>
                  </div>
                  <SiteLink href="/case-studies" className="text-[14px] font-bold text-[#0C65B5] hover:underline">
                    All case studies →
                  </SiteLink>
                </div>
                <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-6">
                  {industry.caseStudies.map((cs) => (
                    <SiteLink
                      key={cs.href}
                      href={cs.href}
                      className="motion-card group border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#EEF5F9]">
                        <div className="motion-media-scale w-full h-full">
                          <img src={resolveAsset(cs.image.src)} alt={cs.image.alt} className="w-full h-full object-cover" />
                        </div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <h3 className="text-[19px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] mb-2">
                            {cs.title}
                          </h3>
                          <p className="text-[14px] text-[#52677B]">{cs.summary}</p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0C65B5]">
                          Explore the layout
                          <ArrowRight size={14} aria-hidden="true" />
                        </span>
                      </div>
                    </SiteLink>
                  ))}
                </div>
              </div>
            )}

            {industry.relatedPortfolio && (
              <div>
                <div className="motion-reveal flex items-end justify-between gap-4 mb-6">
                  <h2 className="text-[24px] font-bold text-[#071D3D]">
                    More work for businesses like yours.
                  </h2>
                  <SiteLink href="/portfolio" className="text-[14px] font-bold text-[#0C65B5] hover:underline">
                    Browse related work →
                  </SiteLink>
                </div>
                <div className="motion-stagger grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {industry.relatedPortfolio.map((proj) => (
                    <SiteLink
                      key={proj.projectId}
                      href={`/portfolio?project=${proj.projectId}`}
                      className="motion-card group border border-[#DCE5EE] rounded-[4px] overflow-hidden"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#EEF5F9]">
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
            )}
          </div>
        </section>
      )}

      <section className="bg-white py-14">
        <div className="epic-container grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              SPECIFIC PRODUCT QUESTIONS?
            </p>
            <h3 className="text-[20px] font-bold text-[#071D3D] mb-3">Go one level deeper.</h3>
            <ul className="space-y-2 text-[14px] font-bold text-[#071D3D]">
              {industry.productLinks.map((link) => (
                <li key={link.href}>
                  <SiteLink href={link.href} className="hover:text-[#0C65B5]">{link.label}</SiteLink>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[16px] font-bold text-[#071D3D] mb-2">Project planning by location</h3>
            <p className="text-[14px] text-[#52677B] mb-3">
              Share the address, access, and surface information so the scope can be reviewed for
              the actual setting.
            </p>
            <div className="flex flex-wrap gap-5 text-[14px] font-bold text-[#0C65B5]">
              <SiteLink href="/service-area/new-york-city" className="hover:underline">New York City →</SiteLink>
              <SiteLink href="/service-area/long-island" className="hover:underline">Long Island →</SiteLink>
              <SiteLink href="/service-area/central-new-jersey" className="hover:underline">Central New Jersey →</SiteLink>
              <SiteLink href="/guides" className="hover:underline">Read the planning guides →</SiteLink>
            </div>
          </div>
        </div>
      </section>

      <FinalCtaStrip
        eyebrow="BRING THE PIECES TOGETHER"
        heading={`Let’s plan your ${industry.name.toLowerCase()} project.`}
        description="Your industry carries into the guided quote request."
        ctaHref={quoteHref}
      />
    </main>
  );
}
