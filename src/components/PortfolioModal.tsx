import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { PortfolioProject } from '../types/site';
import { resolveAsset } from '../data/assets';
import { SiteLink } from './RouterContext';

export function PortfolioModal({
  project,
  onClose,
}: {
  project: PortfolioProject | null;
  onClose: () => void;
}) {
  const [viewIndex, setViewIndex] = useState(0);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setViewIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight' && project.views.length > 1) {
        setViewIndex((prev) => (prev + 1) % project.views.length);
      } else if (e.key === 'ArrowLeft' && project.views.length > 1) {
        setViewIndex((prev) => (prev - 1 + project.views.length) % project.views.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, onClose]);

  if (!project) return null;
  const activeView = project.views[viewIndex] || project.views[0];
  const hasMultiple = project.views.length > 1;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#071D3D]/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white w-full max-w-[960px] max-h-[92vh] overflow-y-auto rounded-[4px] border border-[#DCE5EE]">
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-[#DCE5EE]">
          <div className="flex items-center gap-3 text-[12px] font-bold uppercase tracking-[0.06em] text-[#52677B]">
            <span>{project.badge}</span>
            {hasMultiple && (
              <span>
                Image {viewIndex + 1} of {project.views.length}
              </span>
            )}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close project"
            className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#071D3D] hover:text-[#0C65B5] cursor-pointer py-1 px-2"
          >
            Close project
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Image Column */}
          <div className="md:col-span-7 bg-[#EEF5F9] relative flex flex-col justify-between">
            <div
              className={`aspect-[4/3] w-full overflow-hidden ${
                ['plaque', 'foamflex', 'print-suite', 'bricktech'].includes(project.id)
                  ? 'bg-white'
                  : 'bg-[#071D3D]/5'
              }`}
            >
              <img
                src={resolveAsset(activeView.src)}
                alt={activeView.alt}
                className={`w-full h-full ${
                  ['plaque', 'foamflex', 'print-suite', 'bricktech'].includes(project.id)
                    ? 'object-contain p-3'
                    : 'object-cover'
                }`}
              />
            </div>

            <div className="px-5 py-3 bg-white border-t border-[#DCE5EE] flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] font-bold text-[#071D3D]">{activeView.label}</span>
              {hasMultiple && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Previous image"
                    onClick={() =>
                      setViewIndex((prev) => (prev - 1 + project.views.length) % project.views.length)
                    }
                    className="inline-flex items-center justify-center w-8 h-8 border border-[#DCE5EE] rounded-[4px] text-[#071D3D] hover:border-[#0C65B5] cursor-pointer"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {project.views.map((view, idx) => (
                      <button
                        key={view.label}
                        type="button"
                        onClick={() => setViewIndex(idx)}
                        className={`text-[12px] px-2.5 py-1 border rounded-[3px] cursor-pointer ${
                          idx === viewIndex
                            ? 'bg-[#071D3D] text-white border-[#071D3D]'
                            : 'bg-white text-[#52677B] border-[#DCE5EE] hover:border-[#0C65B5]'
                        }`}
                      >
                        {view.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label="Next image"
                    onClick={() => setViewIndex((prev) => (prev + 1) % project.views.length)}
                    className="inline-flex items-center justify-center w-8 h-8 border border-[#DCE5EE] rounded-[4px] text-[#071D3D] hover:border-[#0C65B5] cursor-pointer"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Info Column */}
          <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-[#0C65B5] mb-2">
                {project.categoryLabel}
              </p>
              <h2
                id="portfolio-modal-title"
                className="text-[24px] font-bold leading-[1.12] tracking-[-0.02em] text-[#071D3D] mb-4"
              >
                {project.title}
              </h2>
              <p className="text-[15px] leading-[1.6] text-[#52677B] mb-5">{project.description}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-bold text-[#071D3D] border-t border-[#DCE5EE] pt-4">
                {project.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-[#DCE5EE] pt-5">
              {project.caseStudyHref && (
                <SiteLink
                  href={project.caseStudyHref}
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-between px-4 py-2.5 border border-[#071D3D] text-[#071D3D] text-[13px] font-bold rounded-[4px] hover:bg-[#EEF5F9]"
                >
                  Read the photo case study
                  <ArrowRight size={15} aria-hidden="true" />
                </SiteLink>
              )}
              <SiteLink
                href={`/quote?service=${project.categorySlug}`}
                onClick={onClose}
                className="w-full inline-flex items-center justify-between px-4 py-3 bg-[#0C65B5] hover:bg-[#095294] text-white text-[13px] font-bold rounded-[5px]"
              >
                Plan a similar project
                <ArrowUpRight size={15} aria-hidden="true" />
              </SiteLink>
              <SiteLink
                href={`/services/${project.categorySlug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#0C65B5] hover:underline pt-1"
              >
                Explore the service
                <ArrowRight size={14} aria-hidden="true" />
              </SiteLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
