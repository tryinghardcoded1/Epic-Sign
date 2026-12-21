import { useEffect, useMemo, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { PORTFOLIO_CATEGORY_FILTERS, PORTFOLIO_PROJECTS } from '../data/portfolioData';
import { resolveAsset } from '../data/assets';
import { subscribeMediaUpdates } from '../lib/mediaStorage';
import type { ImageTypeFilter, PortfolioProject } from '../types/site';
import { useRouter } from '../components/RouterContext';
import { PortfolioModal } from '../components/PortfolioModal';
import { FinalCtaStrip } from '../components/SharedSections';

const PAGE_STEP = 12;
const IMAGE_TYPE_OPTIONS: ImageTypeFilter[] = [
  'All image types',
  'Project photos',
  'Artwork & concepts',
];

export function PortfolioPage() {
  const { search, navigate } = useRouter();
  const [, setMediaVersion] = useState(0);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [imageType, setImageType] = useState<ImageTypeFilter>('All image types');
  const [visibleCount, setVisibleCount] = useState(PAGE_STEP);
  const [activeProject, setActiveProject] = useState<PortfolioProject | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return subscribeMediaUpdates(() => setMediaVersion((v) => v + 1));
  }, []);

  // Sync URL query params (?category=... and ?project=...)
  useEffect(() => {
    const params = new URLSearchParams(search);
    const catParam = (params.get('category') || '').trim();
    const projectParam = (params.get('project') || '').trim();

    if (catParam && PORTFOLIO_CATEGORY_FILTERS.some((c) => c.slug === catParam)) {
      setCategory(catParam);
      setVisibleCount(PAGE_STEP);
    } else if (!catParam) {
      setCategory('all');
    }

    if (projectParam) {
      const match = PORTFOLIO_PROJECTS.find((p) => p.id === projectParam);
      if (match) setActiveProject(match);
    } else {
      setActiveProject(null);
    }
  }, [search]);

  const filteredProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return PORTFOLIO_PROJECTS.filter((p) => {
      if (category !== 'all' && p.categorySlug !== category) return false;
      if (imageType !== 'All image types' && p.filterType !== imageType) return false;
      if (needle) {
        const hay = [
          p.title,
          p.categoryLabel,
          p.badge,
          p.description,
          ...p.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [query, category, imageType]);

  const shownProjects = filteredProjects.slice(0, visibleCount);
  const remaining = Math.max(filteredProjects.length - shownProjects.length, 0);

  const handleCategoryChange = (slug: string) => {
    setCategory(slug);
    setVisibleCount(PAGE_STEP);
    const params = new URLSearchParams(search);
    params.delete('project');
    if (slug === 'all') params.delete('category');
    else params.set('category', slug);
    const nextSearch = params.toString();
    navigate(nextSearch ? `/portfolio?${nextSearch}` : '/portfolio', { replace: true });
  };

  const handleImageTypeChange = (nextType: ImageTypeFilter) => {
    setImageType(nextType);
    setVisibleCount(PAGE_STEP);
  };

  const handleOpenProject = (project: PortfolioProject, triggerEl: HTMLButtonElement | null) => {
    lastTriggerRef.current = triggerEl;
    setActiveProject(project);
    const params = new URLSearchParams(search);
    params.set('project', project.id);
    navigate(`/portfolio?${params.toString()}`, { replace: true });
  };

  const handleCloseModal = () => {
    setActiveProject(null);
    const params = new URLSearchParams(search);
    params.delete('project');
    const nextSearch = params.toString();
    navigate(nextSearch ? `/portfolio?${nextSearch}` : '/portfolio', { replace: true });
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  };

  const handleClearFilters = () => {
    setQuery('');
    setImageType('All image types');
    handleCategoryChange('all');
  };

  return (
    <main id="main" tabIndex={-1} className="outline-none">
      {/* Hero */}
      <section className="bg-white pt-14 pb-10 lg:pt-20 lg:pb-12 border-b border-[#DCE5EE]">
        <div className="epic-container motion-reveal">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-4">
            THE EPIC PORTFOLIO
          </p>
          <h1 className="font-extrabold text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.02] tracking-[-0.04em] text-[#071D3D] mb-5">
            <span className="block">Possibilities.</span>
            <span className="block text-[#0C65B5]">Made visible.</span>
          </h1>
          <p className="text-[17px] leading-[1.6] text-[#52677B] max-w-[640px]">
            Explore storefronts, commercial vehicle graphics, custom lettering, artwork, and design
            concepts. Open a project to see its details and additional views.
          </p>
        </div>
      </section>

      {/* Filter Controls */}
      <section className="bg-[#EEF5F9] border-b border-[#DCE5EE] py-6">
        <div className="epic-container space-y-5">
          {/* Search + Count + Image Type */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="w-full md:max-w-[380px]">
              <label
                htmlFor="portfolio-search"
                className="block text-[12px] font-bold text-[#071D3D] mb-1.5"
              >
                Search portfolio
              </label>
              <div className="relative">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#52677B] pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="portfolio-search"
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisibleCount(PAGE_STEP);
                  }}
                  placeholder="Search names, trades, or graphics"
                  className="w-full h-[42px] pl-9 pr-3 bg-white border border-[#DCE5EE] rounded-[4px] text-[14px] text-[#071D3D] placeholder:text-[#52677B]/70"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2" role="group" aria-label="Filter by image type">
                {IMAGE_TYPE_OPTIONS.map((typeOpt) => (
                  <button
                    key={typeOpt}
                    type="button"
                    onClick={() => handleImageTypeChange(typeOpt)}
                    aria-pressed={imageType === typeOpt}
                    className={`text-[13px] font-bold px-3 h-[38px] rounded-[4px] border cursor-pointer whitespace-nowrap ${
                      imageType === typeOpt
                        ? 'bg-[#071D3D] text-white border-[#071D3D]'
                        : 'bg-white text-[#071D3D] border-[#DCE5EE] hover:border-[#0C65B5]'
                    }`}
                  >
                    {typeOpt}
                  </button>
                ))}
              </div>
              <p
                aria-live="polite"
                className="text-[13px] font-bold text-[#071D3D] tabular-nums whitespace-nowrap"
              >
                {filteredProjects.length}{' '}
                {filteredProjects.length === 1 ? 'project' : 'projects'}
              </p>
            </div>
          </div>

          {/* 9 Category Filters */}
          <div
            className="flex flex-wrap gap-2 pt-1"
            role="group"
            aria-label="Filter by service category"
          >
            {PORTFOLIO_CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryChange(cat.slug)}
                aria-pressed={category === cat.slug}
                className={`text-[13px] font-bold px-3.5 py-2 rounded-[4px] border cursor-pointer ${
                  category === cat.slug
                    ? 'bg-[#0C65B5] text-white border-[#0C65B5]'
                    : 'bg-white text-[#071D3D] border-[#DCE5EE] hover:border-[#0C65B5]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="bg-white py-12 lg:py-16">
        <div className="epic-container">
          {shownProjects.length === 0 ? (
            <div className="border border-[#DCE5EE] bg-[#EEF5F9]/50 rounded-[4px] p-10 text-center space-y-4">
              <p className="text-[18px] font-bold text-[#071D3D]">
                No matching projects found.
              </p>
              <p className="text-[15px] text-[#52677B]">
                Try clearing a filter or searching with a different keyword.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center justify-center px-5 h-[42px] bg-[#0C65B5] text-white text-[13px] font-bold rounded-[4px] cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <>
              <div className="motion-stagger grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {shownProjects.map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={(e) => handleOpenProject(project, e.currentTarget)}
                    className="motion-card group text-left bg-white border border-[#DCE5EE] rounded-[4px] overflow-hidden flex flex-col cursor-pointer hover:border-[#0C65B5]"
                  >
                    <div
                      className={`aspect-[4/3] w-full overflow-hidden ${
                        ['plaque', 'foamflex', 'print-suite', 'bricktech'].includes(project.id)
                          ? 'bg-white'
                          : 'bg-[#EEF5F9]'
                      }`}
                    >
                      <div className="motion-media-scale w-full h-full">
                        <img
                          src={resolveAsset(project.thumb)}
                          alt={project.thumbAlt}
                          loading="lazy"
                          className={`w-full h-full ${
                            ['plaque', 'foamflex', 'print-suite', 'bricktech'].includes(project.id)
                              ? 'object-contain p-2'
                              : 'object-cover'
                          }`}
                        />
                      </div>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3 w-full">
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.06em] text-[#52677B] mb-2">
                          <span>{project.badge}</span>
                          {project.views.length > 1 && (
                            <span className="text-[#0C65B5]">{project.views.length} views</span>
                          )}
                        </div>
                        <h2 className="text-[19px] font-bold leading-[1.18] text-[#071D3D] group-hover:text-[#0C65B5] mb-1">
                          {project.title}
                        </h2>
                        <p className="text-[14px] text-[#52677B]">{project.categoryLabel}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {remaining > 0 && (
                <div className="mt-12 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => Math.min(prev + PAGE_STEP, filteredProjects.length))}
                    className="inline-flex items-center justify-center gap-2 px-7 h-[48px] bg-white border border-[#071D3D] text-[#071D3D] hover:bg-[#071D3D] hover:text-white text-[14px] font-bold rounded-[4px] cursor-pointer transition-colors"
                  >
                    Show more projects ({remaining} remaining)
                  </button>
                </div>
              )}
            </>
          )}

          <p className="motion-reveal mt-12 pt-6 border-t border-[#DCE5EE] text-[14px] text-[#52677B]">
            Portfolio images, original installation photographs, and design concepts are labeled
            individually. Open a project for the available views and layout details.
          </p>
        </div>
      </section>

      <PortfolioModal project={activeProject} onClose={handleCloseModal} />
      <FinalCtaStrip />
    </main>
  );
}
