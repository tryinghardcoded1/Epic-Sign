import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { resolveAsset } from '../data/assets';
import { SERVICES_DATA } from '../data/servicesData';
import { INDUSTRIES_DATA } from '../data/industriesData';
import { GUIDES } from '../data/caseStudiesAndGuidesData';
import { PORTFOLIO_PROJECTS } from '../data/portfolioData';
import { SiteLink } from '../components/RouterContext';
import { CinematicHero } from '../components/CinematicHero';
import { FinalCtaStrip } from '../components/SharedSections';

export function HomePage() {
  const featuredIds = [
    'fire-safety-wrap',
    'soupreme-mobile-detailing',
    'momo-bros-food-truck',
    'wake-n-bean',
    'filly-luv-sign',
    'kk-convenience',
  ] as const;

  const objectPositionById: Record<string, string> = {
    'fire-safety-wrap': '50% 45%',
    'soupreme-mobile-detailing': '50% 50%',
    'momo-bros-food-truck': '50% 48%',
    'wake-n-bean': '50% 35%',
    'filly-luv-sign': '50% 42%',
    'kk-convenience': '50% 45%',
  };

  const featuredWork = featuredIds
    .map((id) => PORTFOLIO_PROJECTS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p))
    .map((project) => ({
      href: `/portfolio?project=${project.id}`,
      src: project.thumb,
      alt: project.thumbAlt,
      sourceLabel: project.badge,
      title: project.title,
      category: project.categoryLabel,
      objectPosition: objectPositionById[project.id] || '50% 50%',
    }));

  const guideOrder = ['planning-a-storefront-sign', 'vehicle-wrap-coverage', 'print-ready-artwork'];
  const orderedGuides = guideOrder.map((slug) => GUIDES.find((g) => g.slug === slug)!);

  const processSteps = [
    {
      number: '01',
      title: 'Tell us the goal',
      description:
        'Share your location, photos, approximate size, and what you want the project to achieve.',
    },
    {
      number: '02',
      title: 'Shape the direction',
      description:
        'We review the format, material, artwork, and installation requirements for your project.',
    },
    {
      number: '03',
      title: 'Approve the details',
      description:
        'Confirm the design proof, wording, dimensions, and quoted scope before production.',
    },
    {
      number: '04',
      title: 'Bring it to life',
      description:
        'Move into fabrication, printing, and the agreed installation or delivery plan.',
    },
  ];

  const capabilityItems = ['STOREFRONTS', 'VEHICLES', 'SPACES', 'PRINT'];

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {/* 1. CINEMATIC VIDEO BILLBOARD HERO */}
      <CinematicHero />

      {/* 2. BROOKLYN INTRODUCTION (38% / 1fr split) */}
      <section className="bg-white pt-14 pb-16 lg:pt-24 lg:pb-24">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-[38%_1fr] gap-10 lg:gap-16 items-start">
          <div className="motion-reveal">
            <div className="flex items-center gap-3.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-5">
              <span className="inline-block w-[38px] h-[3px] bg-[#0C65B5] shrink-0" aria-hidden="true" />
              <span>YOUR BROOKLYN SIGN AND GRAPHICS SHOP</span>
            </div>
            <h2 className="font-display text-[30px] lg:text-[40px] font-extrabold leading-[1.12] tracking-[-0.035em] text-[#071D3D] text-balance">
              Custom signs for NYC,
              <br />
              Long Island, and Central NJ.
            </h2>
          </div>
          <div className="motion-reveal space-y-5 text-[16px] lg:text-[18px] leading-[1.7] text-[#52677B]">
            <p>
              Epic Signs &amp; Graphics helps businesses turn their branding into storefront signs,
              channel letters, awnings, window graphics, vehicle wraps, interior signage, and
              large-format print. The project starts with the actual location or vehicle, the message
              you want customers to understand, and the finished result you need.
            </p>
            <p>
              A new opening may need a coordinated storefront package. An established business may
              need a new sign face, a refreshed awning cover, clearer window information, or a
              consistent fleet design. We review materials, artwork, dimensions, and installation
              scope together so the quote reflects the complete project.
            </p>
            <div className="pt-1">
              <SiteLink
                href="/about"
                className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5] transition-colors"
              >
                <span>Get to know Epic</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </SiteLink>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PALE CAPABILITIES STRIPE */}
      <section aria-label="Core capabilities" className="w-full bg-[#EEF5F9] py-6">
        <div className="epic-container motion-reveal flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-[12px] font-bold uppercase tracking-[0.06em] text-[#071D3D]">
          {capabilityItems.map((label) => (
            <div key={label} className="inline-flex items-center gap-4 sm:gap-6">
              <span>{label}</span>
              <ArrowDownRight size={14} className="text-[#0C65B5]" aria-hidden="true" />
            </div>
          ))}
          <span className="text-[#0C65B5]">ONE EPIC PARTNER</span>
        </div>
      </section>

      {/* 4. WHAT WE MAKE — EIGHT NUMBERED SERVICES (TWO COLUMNS) */}
      <section className="bg-white py-16 lg:py-24">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-4">
                WHAT WE MAKE
              </p>
              <h2 className="font-display text-[32px] lg:text-[48px] font-extrabold leading-[1.07] tracking-[-0.04em] text-[#071D3D] text-balance">
                Your brand, in every dimension.
              </h2>
            </div>
            <p className="text-[16px] lg:text-[18px] leading-[1.6] text-[#52677B] max-w-[360px]">
              One project or a complete refresh. Find the right starting point for your business.
            </p>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 gap-x-12 my-9">
            {SERVICES_DATA.map((service, idx) => (
              <SiteLink
                key={service.slug}
                href={service.path}
                className="motion-service-row group flex items-center gap-5 min-h-[100px] border-t border-[#D6E0E8] hover:border-[#0C65B5] py-5"
              >
                <span className="text-[12px] font-bold tracking-[0.05em] text-[#52677B] tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[21px] font-bold leading-[1.15] tracking-[-0.025em] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-1.5">
                    {service.name}
                  </h3>
                  <p className="text-[14px] lg:text-[15px] leading-[1.6] text-[#52677B]">
                    {service.shortDesc}
                  </p>
                </div>
                <ArrowUpRight
                  size={19}
                  className="ml-auto shrink-0 text-[#23608C] group-hover:text-[#0C65B5]"
                  aria-hidden="true"
                />
              </SiteLink>
            ))}
          </div>

          <div className="motion-reveal">
            <SiteLink
              href="/quote?service=not-sure"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5] transition-colors"
            >
              <span>Not sure what you need? Let’s figure it out</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      </section>

      {/* 5. IDEAS MADE VISIBLE — SIX FEATURED PORTFOLIO CARDS ON PALE BAND */}
      <section className="w-full bg-[#EEF5F9] py-16 lg:py-24">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-4">
                IDEAS MADE VISIBLE
              </p>
              <h2 className="font-display text-[32px] lg:text-[48px] font-extrabold leading-[1.07] tracking-[-0.04em] text-[#071D3D] text-balance">
                See what’s possible.
              </h2>
            </div>
            <SiteLink
              href="/portfolio"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Browse the portfolio</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-7 mb-7">
            {featuredWork.map((item) => (
              <SiteLink
                key={item.href}
                href={item.href}
                className="motion-card group block"
              >
                <div className="relative aspect-[1.64] w-full overflow-hidden rounded-[4px] bg-[#E9EEF3] mb-4">
                  <div className="motion-media-scale w-full h-full">
                    <img
                      src={resolveAsset(item.src)}
                      alt={item.alt}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      style={{ objectPosition: item.objectPosition }}
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="absolute right-3 top-3 w-9 h-9 rounded-full bg-white text-[#071D3D] group-hover:text-[#0C65B5] inline-flex items-center justify-center shadow-sm transition-colors"
                  >
                    <ArrowUpRight size={16} />
                  </span>
                </div>
                <h3 className="text-[20px] lg:text-[22px] font-bold leading-[1.2] tracking-[-0.02em] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors mb-1.5">
                  {item.title}
                </h3>
                <p className="text-[12px] text-[#52677B]">
                  <span>{item.category}</span>
                  <span className="mx-1.5 text-[#52677B]/60" aria-hidden="true">·</span>
                  <span>{item.sourceLabel}</span>
                </p>
              </SiteLink>
            ))}
          </div>

          <p className="motion-reveal text-[13px] text-[#52677B]">
            Selected storefront and vehicle projects. Open a project for its details and available
            views.
          </p>
        </div>
      </section>

      {/* 6. SIGNS BY INDUSTRY — RULED 3x2 GRID */}
      <section className="bg-white py-16 lg:py-24">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-4">
                SIGNS BY INDUSTRY
              </p>
              <h2 className="font-display text-[32px] lg:text-[48px] font-extrabold leading-[1.07] tracking-[-0.04em] text-[#071D3D] text-balance">
                Start with your business.
              </h2>
            </div>
            <SiteLink
              href="/industries"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore industry packages</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-10">
            {INDUSTRIES_DATA.map((ind) => (
              <SiteLink
                key={ind.slug}
                href={ind.path}
                className="motion-service-row group block border-t border-[#D6E0E8] hover:border-[#0C65B5] pt-6"
              >
                <h3 className="text-[20px] lg:text-[22px] font-bold leading-[1.18] tracking-[-0.025em] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors duration-200 mb-3 inline-flex items-center gap-1.5">
                  <span>{ind.name}</span>
                  <ArrowUpRight size={17} className="shrink-0" aria-hidden="true" />
                </h3>
                <p className="text-[14px] lg:text-[15px] leading-[1.62] text-[#52677B]">
                  {ind.shortDesc}
                </p>
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FROM IDEA TO INSTALLATION — FOUR NUMBERED RULED COLUMNS */}
      <section className="bg-white pb-16 lg:pb-24 pt-6 lg:pt-10">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-4">
                FROM IDEA TO INSTALLATION
              </p>
              <h2 className="font-display text-[32px] lg:text-[48px] font-extrabold leading-[1.07] tracking-[-0.04em] text-[#071D3D] text-balance">
                A clear path to a better presence.
              </h2>
            </div>
            <p className="text-[16px] lg:text-[18px] leading-[1.6] text-[#52677B] max-w-[360px]">
              You bring the vision. We help turn it into a practical production plan.
            </p>
          </div>

          <div className="motion-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
            {processSteps.map((step) => (
              <article key={step.number} className="border-t border-[#D6E0E8] pt-6">
                <p className="text-[29px] font-bold text-[#527C93] leading-none mb-6 tabular-nums">
                  {step.number}
                </p>
                <h3 className="text-[21px] font-bold tracking-[-0.025em] text-[#071D3D] mb-3">
                  {step.title}
                </h3>
                <p className="text-[14px] lg:text-[15px] leading-[1.62] text-[#52677B]">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. LOCAL ROOTS. REGIONAL REACH. — NAVY BAND */}
      <section className="w-full bg-[#071D3D] text-white py-16 lg:py-24">
        <div className="epic-container grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
          <div className="motion-reveal">
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#9DDBFF] mb-5">
              LOCAL ROOTS. REGIONAL REACH.
            </p>
            <h2 className="font-display text-[32px] lg:text-[46px] font-extrabold leading-[1.08] tracking-[-0.035em] text-white mb-7 text-balance">
              Brooklyn based.
              <br />
              Ready for your neighborhood.
            </h2>
            <SiteLink
              href="/service-area"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#9DDBFF] hover:text-white hover:underline transition-colors"
            >
              <span>Explore our service area</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>

          <div className="motion-slide-right">
            <SiteLink
              href="/service-area/new-york-city"
              className="motion-service-row group block border-b border-white/25 hover:border-[#9DDBFF] pb-5 mb-5"
            >
              <h3 className="text-[21px] font-bold text-white group-hover:text-[#9DDBFF] transition-colors mb-1.5 inline-flex items-center gap-1.5">
                <span>New York City</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </h3>
              <p className="text-[14px] lg:text-[15px] text-[#D2E5F8]">
                Brooklyn · Manhattan · Queens · The Bronx · Staten Island
              </p>
            </SiteLink>

            <SiteLink
              href="/service-area/long-island"
              className="motion-service-row group block border-b border-white/25 hover:border-[#9DDBFF] pb-5 mb-5"
            >
              <h3 className="text-[21px] font-bold text-white group-hover:text-[#9DDBFF] transition-colors mb-1.5 inline-flex items-center gap-1.5">
                <span>Long Island</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </h3>
              <p className="text-[14px] lg:text-[15px] text-[#D2E5F8]">
                Nassau County · Suffolk County
              </p>
            </SiteLink>

            <SiteLink
              href="/service-area/central-new-jersey"
              className="motion-service-row group block border-b border-white/25 hover:border-[#9DDBFF] pb-5"
            >
              <h3 className="text-[21px] font-bold text-white group-hover:text-[#9DDBFF] transition-colors mb-1.5 inline-flex items-center gap-1.5">
                <span>Central New Jersey</span>
                <ArrowUpRight size={17} aria-hidden="true" />
              </h3>
              <p className="text-[14px] lg:text-[15px] text-[#D2E5F8]">
                Woodbridge · Fords · Surrounding communities
              </p>
            </SiteLink>
          </div>
        </div>
      </section>

      {/* 9. BEFORE THE FIRST PROOF — THREE PLANNING GUIDES */}
      <section className="bg-white py-16 lg:py-24">
        <div className="epic-container">
          <div className="motion-reveal flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-4">
                BEFORE THE FIRST PROOF
              </p>
              <h2 className="font-display text-[32px] lg:text-[48px] font-extrabold leading-[1.07] tracking-[-0.04em] text-[#071D3D] text-balance">
                Plan a better project.
              </h2>
            </div>
            <SiteLink
              href="/guides"
              className="motion-link-arrow inline-flex items-center gap-2 text-[14px] font-bold text-[#071D3D] hover:text-[#0C65B5] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore planning guides</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>

          <div className="motion-stagger grid grid-cols-1 md:grid-cols-3 gap-7">
            {orderedGuides.map((guide) => (
              <SiteLink
                key={guide.slug}
                href={guide.path}
                className="motion-service-row group border-t border-[#D6E0E8] hover:border-[#0C65B5] pt-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#1B547D] mb-3">
                    {guide.readTime}
                  </p>
                  <h3 className="text-[20px] lg:text-[22px] font-bold leading-[1.2] tracking-[-0.025em] text-[#071D3D] group-hover:text-[#0C65B5] transition-colors mb-3">
                    {guide.shortTitle}
                  </h3>
                  <p className="text-[14px] lg:text-[15px] leading-[1.62] text-[#52677B]">
                    {guide.summary}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[14px] font-bold text-[#071D3D] group-hover:text-[#0C65B5] transition-colors">
                  <span>Read guide</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </SiteLink>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FINAL CTA STRIP */}
      <FinalCtaStrip />
    </main>
  );
}
