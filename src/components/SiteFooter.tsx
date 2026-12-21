import { ArrowUpRight, MapPin } from 'lucide-react';
import { FOOTER_EXPLORE_LINKS, FOOTER_START_LINKS } from '../data/routes';
import { SiteLink } from './RouterContext';

export function SiteFooter() {
  return (
    <footer className="w-full bg-[#071D3D] text-white mt-auto">
      <div className="epic-container pt-14 pb-10">
        <div className="motion-stagger grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
          {/* Column 1: Brand */}
          <div className="md:col-span-5 space-y-4">
            <SiteLink href="/" ariaLabel="Epic Signs & Graphics" className="inline-block">
              <img
                src="/images/epic-signs-logo-light.svg"
                alt="Epic Signs & Graphics"
                width={156}
                height={92}
                className="h-[84px] w-auto block"
              />
            </SiteLink>
            <p className="text-[14px] leading-[1.6] text-[#C6D4E4] max-w-[260px]">
              Signs, graphics, and print that bring your business into focus.
            </p>
            <p className="inline-flex items-center gap-2 text-[13px] text-[#C6D4E4]">
              <MapPin size={14} className="shrink-0" aria-hidden="true" />
              Brooklyn, New York
            </p>
          </div>

          {/* Column 2: Explore */}
          <div className="md:col-span-3">
            <h2 className="text-[13px] font-bold text-white mb-4">Explore</h2>
            <ul className="space-y-2.5">
              {FOOTER_EXPLORE_LINKS.map((link) => (
                <li key={link.href}>
                  <SiteLink
                    href={link.href}
                    className="text-[13px] text-[#C6D4E4] hover:text-white transition-colors"
                  >
                    {link.label}
                  </SiteLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Start a project */}
          <div className="md:col-span-4">
            <h2 className="text-[13px] font-bold text-white mb-4">Start a project</h2>
            <ul className="space-y-2.5 mb-5">
              {FOOTER_START_LINKS.map((link) => (
                <li key={link.href}>
                  <SiteLink
                    href={link.href}
                    className="motion-link-arrow text-[13px] text-[#C6D4E4] hover:text-white transition-colors inline-flex items-center gap-1"
                  >
                    {link.label}
                    {link.arrow && <ArrowUpRight size={13} aria-hidden="true" />}
                  </SiteLink>
                </li>
              ))}
            </ul>
            <div className="text-[12px] leading-[1.55] text-[#9BB0C7] space-y-0.5">
              <p>Project details are saved for review.</p>
              <p>This private preview does not send email notifications.</p>
            </div>
          </div>
        </div>

        {/* Bottom Rule */}
        <div className="motion-reveal border-t border-white/15 pt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12px] text-[#9BB0C7]">
          <p>© 2026 Epic Signs &amp; Graphics Inc.</p>
          <p>Private preview · Only you can access this site</p>
        </div>
      </div>
    </footer>
  );
}
