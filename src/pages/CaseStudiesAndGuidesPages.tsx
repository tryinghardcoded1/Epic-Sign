import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CASE_STUDIES, GUIDES } from '../data/caseStudiesAndGuidesData';
import { resolveAsset } from '../data/assets';
import type { CaseStudyRecord, GuideRecord } from '../types/site';
import { SiteLink } from '../components/RouterContext';
import { FinalCtaStrip } from '../components/SharedSections';

export function CaseStudiesIndexPage() {
  const ordered = ['flatlands-bakery', 'taco-gyro', 'wake-n-bean', 'queens-glam-palace'].map(
    (slug) => CASE_STUDIES.find((c) => c.slug === slug)!,
  );

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            FROM THE ORIGINAL PORTFOLIO
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[54px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] mb-5">
            Real photographs.
            <br />
            Useful project notes.
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[640px]">
            Photo-led case studies of visible storefront layouts, sign hierarchy, awning graphics,
            and glass coverage. Use these documented examples to plan the details of your own
            project.
          </p>
        </div>
      </section>

      <section className="bg-[#EEF5F9] py-16">
        <div className="epic-container motion-stagger grid grid-cols-1 md:grid-cols-2 gap-8">
          {ordered.map((study) => (
            <SiteLink
              key={study.slug}
              href={study.path}
              className="motion-card group bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCE5EE]">
                <div className="motion-media-scale w-full h-full">
                  <img
                    src={resolveAsset(study.image.src)}
                    alt={study.image.alt}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="p-7 flex-1 flex flex-col justify-between gap-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-2">
                    Original portfolio photograph · {study.industryLabel}
                  </p>
                  <h2 className="text-[24px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] mb-2">
                    {study.name}
                  </h2>
                  <p className="text-[15px] leading-[1.6] text-[#52677B]">{study.summary}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0C65B5]">
                  Read the case study
                  <ArrowRight size={15} aria-hidden="true" />
                </span>
              </div>
            </SiteLink>
          ))}
        </div>
      </section>

      <FinalCtaStrip />
    </main>
  );
}

export function CaseStudyDetailPage({ study }: { study: CaseStudyRecord }) {
  const others = study.otherSlugs
    .map((slug) => CASE_STUDIES.find((c) => c.slug === slug))
    .filter((c): c is CaseStudyRecord => Boolean(c));

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-10 pb-14 lg:pt-14 lg:pb-16">
        <div className="epic-container">
          <div className="motion-reveal">
            <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
              <SiteLink href="/case-studies" className="hover:text-[#0C65B5]">
                Photo case studies
              </SiteLink>
              <span className="mx-2">/</span>
              <span className="text-[#071D3D] font-bold">{study.name}</span>
            </nav>

            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
              {study.eyebrow}
            </p>
            <h1 className="font-extrabold text-[36px] sm:text-[48px] leading-[1.04] tracking-[-0.04em] text-[#071D3D] max-w-[820px] mb-5">
              {study.heroTitle}
            </h1>
            <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[680px] mb-8">
              {study.heroLead}
            </p>
          </div>

          <figure className="motion-reveal">
            <div className="aspect-[16/9] max-h-[540px] w-full overflow-hidden rounded-[4px] border border-[#DCE5EE] bg-[#EEF5F9]">
              <div className="motion-media-scale w-full h-full">
                <img
                  src={resolveAsset(study.image.src)}
                  alt={study.image.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <figcaption className="mt-3 text-[13px] text-[#52677B]">
              {study.addressNote && (
                <span className="font-bold text-[#071D3D] mr-3">{study.addressNote}</span>
              )}
              {study.creditNote}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-b border-[#DCE5EE] py-16">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8">
            <div className="motion-reveal">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                WHAT THE PHOTOGRAPH SHOWS
              </p>
              <h2 className="text-[28px] font-bold text-[#071D3D] mb-6">
                The visible project details.
              </h2>
            </div>
            <div className="motion-stagger grid grid-cols-1 sm:grid-cols-3 gap-6">
              {study.details.map((d) => (
                <div key={d.title} className="bg-white border border-[#DCE5EE] rounded-[4px] p-5">
                  <h3 className="text-[16px] font-bold text-[#071D3D] mb-2">{d.title}</h3>
                  <p className="text-[14px] leading-[1.55] text-[#52677B]">{d.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 motion-reveal bg-white border border-[#DCE5EE] rounded-[4px] p-6 space-y-5">
            <div>
              <h3 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-3">
                Explore the services
              </h3>
              <ul className="space-y-2 text-[14px] font-bold text-[#071D3D]">
                {study.services.map((link) => (
                  <li key={link.href}>
                    <SiteLink href={link.href} className="hover:text-[#0C65B5]">
                      {link.label} →
                    </SiteLink>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-[#DCE5EE] pt-4 space-y-3">
              <SiteLink
                href={study.quoteHref}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold h-[44px] rounded-[5px]"
              >
                Plan a similar project
                <ArrowUpRight size={14} aria-hidden="true" />
              </SiteLink>
              <SiteLink
                href={study.industryHref}
                className="block text-[13px] font-bold text-[#0C65B5] hover:underline"
              >
                Explore the industry package →
              </SiteLink>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8 space-y-10 motion-reveal">
            {study.narrative.map((block) => (
              <div key={block.title}>
                <h2 className="text-[24px] font-bold text-[#071D3D] mb-3">{block.title}</h2>
                <div className="space-y-4 text-[16px] leading-[1.68] text-[#52677B]">
                  {block.paragraphs.map((p) => (
                    <p key={p.slice(0, 30)}>{p}</p>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 motion-reveal">
            <div className="border-t-2 border-[#071D3D] pt-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                FOR YOUR OWN PROJECT
              </p>
              <h3 className="text-[20px] font-bold text-[#071D3D] mb-4">Useful takeaways</h3>
              <ul className="space-y-3 text-[14px] leading-[1.55] text-[#52677B] list-disc pl-4">
                {study.takeaways.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-[#DCE5EE] py-16">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              MORE FROM THE PORTFOLIO
            </p>
            <h2 className="text-[28px] font-bold text-[#071D3D] mb-8">Explore another storefront.</h2>
          </div>
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-6">
            {others.map((other) => (
              <SiteLink
                key={other.slug}
                href={other.path}
                className="motion-card group bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#DCE5EE]">
                  <div className="motion-media-scale w-full h-full">
                    <img
                      src={resolveAsset(other.image.src)}
                      alt={other.image.alt}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="text-[18px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] mb-1">
                    {other.name}
                  </h3>
                  <span className="text-[13px] font-bold text-[#0C65B5]">Read case study →</span>
                </div>
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaStrip
        eyebrow="YOUR NEXT PROJECT"
        heading="Bring your storefront into focus."
        description="Share your location, photos, dimensions, and the pieces you need."
        ctaLabel="Start a project brief"
        ctaHref={study.quoteHref}
      />
    </main>
  );
}

export function GuidesIndexPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-14 pb-12 lg:pt-20 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            PLAN WITH CONFIDENCE
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[54px] leading-[1.03] tracking-[-0.04em] text-[#071D3D] mb-5">
            Good information.
            <br />
            Better decisions.
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[640px]">
            Practical guides for the questions that come before a sign, wrap, or print order. Use
            them to compare options, gather the right details, and prepare a clearer project brief.
          </p>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="epic-container motion-stagger border-t border-[#DCE5EE] divide-y divide-[#DCE5EE]">
          {GUIDES.map((guide, idx) => (
            <SiteLink
              key={guide.slug}
              href={guide.path}
              className="motion-service-row group py-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            >
              <div className="md:col-span-1 text-[13px] font-bold text-[#0C65B5] tabular-nums">
                {String(idx + 1).padStart(2, '0')}
              </div>
              <div className="md:col-span-9">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#52677B] mb-2">
                  {guide.categoryLabel.toUpperCase()} · {guide.readTime}
                </p>
                <h2 className="text-[26px] font-bold leading-[1.15] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-3">
                  {guide.shortTitle}
                </h2>
                <p className="text-[15px] leading-[1.6] text-[#52677B] max-w-[680px]">
                  {guide.summary}
                </p>
              </div>
              <div className="md:col-span-2 md:text-right pt-1">
                <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#0C65B5] group-hover:underline">
                  Read the guide
                  <ArrowRight size={14} aria-hidden="true" />
                </span>
              </div>
            </SiteLink>
          ))}
        </div>
      </section>

      <FinalCtaStrip heading="Ready to turn the idea into a project?" />
    </main>
  );
}

export function GuideDetailPage({ guide }: { guide: GuideRecord }) {
  const others = guide.otherSlugs
    .map((slug) => GUIDES.find((g) => g.slug === slug))
    .filter((g): g is GuideRecord => Boolean(g));

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      <section className="bg-white pt-10 pb-12 lg:pt-14 lg:pb-16 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal max-w-[880px] ml-auto mr-auto lg:ml-[max(0px,calc((100%-1236px)/2))]">
          <nav aria-label="Breadcrumb" className="text-[13px] text-[#52677B] mb-6">
            <SiteLink href="/guides" className="hover:text-[#0C65B5]">Planning guides</SiteLink>
            <span className="mx-2">/</span>
            <span className="text-[#071D3D] font-bold">{guide.categoryLabel}</span>
          </nav>

          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
            EPIC PROJECT PLANNING · {guide.readTime}
          </p>
          <h1 className="font-extrabold text-[34px] sm:text-[46px] leading-[1.06] tracking-[-0.03em] text-[#071D3D] mb-5">
            {guide.shortTitle}
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B]">{guide.summary}</p>
        </div>
      </section>

      <section className="bg-white py-14 lg:py-20">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contents Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <div className="bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-6 sticky top-6">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.06em] text-[#071D3D] mb-4">
                In this guide
              </h2>
              <ol className="space-y-2.5 text-[14px] text-[#52677B]">
                {guide.sections.map((sec) => (
                  <li key={sec.id}>
                    <SiteLink
                      href={`${guide.path}#${sec.id}`}
                      className="hover:text-[#0C65B5] block leading-[1.4]"
                    >
                      {sec.heading}
                    </SiteLink>
                  </li>
                ))}
              </ol>
              <div className="border-t border-[#DCE5EE] mt-6 pt-5 space-y-3">
                <SiteLink
                  href={guide.quoteHref}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold h-[44px] rounded-[5px]"
                >
                  Start a project
                  <ArrowUpRight size={14} aria-hidden="true" />
                </SiteLink>
                <SiteLink
                  href={guide.serviceLink.href}
                  className="block text-[13px] font-bold text-[#0C65B5] hover:underline"
                >
                  {guide.serviceLink.label} →
                </SiteLink>
              </div>
            </div>
          </aside>

          {/* Article Body */}
          <article className="lg:col-span-8 space-y-10 max-w-[74ch]">
            <div className="motion-reveal space-y-4 text-[16px] leading-[1.7] text-[#52677B]">
              {guide.introParagraphs.map((p) => (
                <p key={p.slice(0, 30)}>{p}</p>
              ))}
            </div>

            {guide.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="motion-reveal scroll-mt-8">
                <h2 className="text-[24px] font-bold text-[#071D3D] mb-3">{sec.heading}</h2>
                <div className="space-y-4 text-[16px] leading-[1.7] text-[#52677B]">
                  {sec.paragraphs.map((p) => (
                    <p key={p.slice(0, 30)}>{p}</p>
                  ))}
                  {sec.bullets && (
                    <ul className="list-disc pl-5 space-y-2 pt-2">
                      {sec.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}

            <div className="motion-reveal bg-[#EEF5F9] border border-[#DCE5EE] rounded-[4px] p-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                READY TO SEND
              </p>
              <h2 className="text-[22px] font-bold text-[#071D3D] mb-4">Your project checklist</h2>
              <ul className="space-y-2.5 text-[15px] text-[#52677B] list-disc pl-5 mb-6">
                {guide.checklist.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <SiteLink
                href={guide.quoteHref}
                className="motion-btn-primary inline-flex items-center gap-2 bg-[#0C65B5] hover:bg-[#095294] text-white text-[14px] font-bold px-5 h-[46px] rounded-[5px]"
              >
                Use these details in your quote
                <ArrowUpRight size={15} aria-hidden="true" />
              </SiteLink>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-[#EEF5F9] border-t border-[#DCE5EE] py-16">
        <div className="epic-container">
          <div className="motion-reveal">
            <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
              KEEP PLANNING
            </p>
            <h2 className="text-[28px] font-bold text-[#071D3D] mb-8">More useful guides.</h2>
          </div>
          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 gap-7">
            {others.map((other) => (
              <SiteLink
                key={other.slug}
                href={other.path}
                className="motion-service-row group bg-white border border-[#DCE5EE] hover:border-[#0C65B5] rounded-[4px] p-7 flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="text-[20px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-2">
                    {other.shortTitle}
                  </h3>
                  <p className="text-[14px] leading-[1.6] text-[#52677B]">{other.summary}</p>
                </div>
                <span className="text-[13px] font-bold text-[#0C65B5]">Read guide →</span>
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      <FinalCtaStrip ctaHref={guide.quoteHref} />
    </main>
  );
}

export function NotFoundPage() {
  return (
    <main id="main" tabIndex={-1} className="outline-none py-24 lg:py-32">
      <div className="epic-container max-w-[640px]">
        <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-3">
          404 · PAGE NOT FOUND
        </p>
        <h1 className="font-extrabold text-[40px] sm:text-[52px] leading-[1.05] tracking-[-0.03em] text-[#071D3D] mb-4">
          We couldn’t find that page.
        </h1>
        <p className="text-[16px] leading-[1.6] text-[#52677B] mb-8">
          The address may have been mistyped or moved. You can return to the homepage or browse our
          services below.
        </p>
        <div className="flex flex-wrap gap-4">
          <SiteLink
            href="/"
            className="inline-flex items-center justify-center px-6 h-[46px] bg-[#0C65B5] text-white text-[14px] font-bold rounded-[5px]"
          >
            Back to home
          </SiteLink>
          <SiteLink
            href="/services"
            className="inline-flex items-center justify-center px-6 h-[46px] border border-[#071D3D] text-[#071D3D] text-[14px] font-bold rounded-[5px]"
          >
            Browse services
          </SiteLink>
        </div>
      </div>
    </main>
  );
}
