import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { HEADER_PRODUCTS_MENU, HEADER_SERVICES_MENU } from '../data/routes';
import { SiteLink, useRouter } from './RouterContext';

export function SiteHeader() {
  const { pathname } = useRouter();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close menus on route change
  useEffect(() => {
    setServicesOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!servicesOpen && !mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (servicesOpen) {
          setServicesOpen(false);
          triggerRef.current?.focus();
        }
        if (mobileOpen) {
          setMobileOpen(false);
        }
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (servicesOpen && dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [servicesOpen, mobileOpen]);

  const isActive = (prefix: string) =>
    pathname === prefix || (prefix !== '/' && pathname.startsWith(prefix + '/'));

  const navLinkClass = (active: boolean) =>
    `motion-nav-link text-[14px] font-bold leading-none whitespace-nowrap shrink-0 transition-colors duration-200 ${
      active ? 'text-[#0C65B5]' : 'text-[#071D3D] hover:text-[#0C65B5]'
    }`;

  return (
    <header className="relative w-full z-40 bg-white border-b border-[#E3E9EE]">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      {/* Top Regional Utility Band (matches preview) */}
      <div className="bg-[#071D3D] text-[#D9EEFA] h-[32px] flex items-center">
        <div className="epic-container w-full flex items-center justify-between gap-3 text-[12px] sm:text-[13px] leading-none">
          <span className="truncate">Brooklyn roots. Bigger possibilities.</span>
          <span className="hidden sm:inline shrink-0 whitespace-nowrap">
            NYC · Long Island · Central NJ
          </span>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="epic-container flex items-center justify-between min-h-[72px] lg:min-h-[100px] gap-6">
        <SiteLink
          href="/"
          ariaLabel="Epic Signs & Graphics"
          className="shrink-0 flex items-center"
        >
          <img
            src="/images/epic-signs-logo-dark.svg"
            alt="Epic Signs & Graphics"
            width={130}
            height={77}
            className="h-[54px] lg:h-[74px] w-auto block"
          />
        </SiteLink>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-[22px] xl:gap-[32px]">
          <div className="relative" ref={dropdownRef}>
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={servicesOpen}
              aria-controls="services-disclosure-panel"
              onClick={() => setServicesOpen((prev) => !prev)}
              className={`motion-nav-link inline-flex items-center gap-1 text-[14px] font-bold leading-none py-2 cursor-pointer transition-colors duration-200 whitespace-nowrap shrink-0 ${
                isActive('/services') || isActive('/products')
                  ? 'text-[#0C65B5]'
                  : 'text-[#071D3D] hover:text-[#0C65B5]'
              }`}
            >
              Services
              <ChevronDown
                size={14}
                className={`transition-transform duration-150 ${servicesOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {servicesOpen && (
              <div
                id="services-disclosure-panel"
                className="absolute left-0 top-full mt-2 w-[520px] bg-white border border-[#DCE5EE] rounded-[4px] p-6 z-50 text-[#071D3D] shadow-[0_16px_35px_rgba(10,34,51,0.14)]"
              >
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#DCE5EE]">
                  <SiteLink
                    href="/services"
                    className="text-[13px] font-bold text-[#0C65B5] hover:underline inline-flex items-center gap-1"
                  >
                    Explore all services
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </SiteLink>
                  <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#52677B]">
                    8 Categories
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 mb-5">
                  {HEADER_SERVICES_MENU.map((item) => (
                    <SiteLink
                      key={item.href}
                      href={item.href}
                      className="text-[14px] text-[#071D3D] hover:text-[#0C65B5] py-0.5"
                    >
                      {item.label}
                    </SiteLink>
                  ))}
                </div>
                <div className="pt-4 border-t border-[#DCE5EE]">
                  <div className="flex items-center justify-between mb-3">
                    <SiteLink
                      href="/products"
                      className="text-[12px] font-bold uppercase tracking-[0.05em] text-[#52677B] hover:text-[#0C65B5]"
                    >
                      Specific products
                    </SiteLink>
                  </div>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2">
                    {HEADER_PRODUCTS_MENU.map((item) => (
                      <SiteLink
                        key={item.href}
                        href={item.href}
                        className="text-[13px] text-[#52677B] hover:text-[#0C65B5]"
                      >
                        {item.label}
                      </SiteLink>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <SiteLink
            href="/portfolio"
            ariaCurrent={isActive('/portfolio') ? 'page' : undefined}
            className={navLinkClass(isActive('/portfolio'))}
          >
            Our work
          </SiteLink>
          <SiteLink
            href="/print-shop"
            ariaCurrent={isActive('/print-shop') ? 'page' : undefined}
            className={navLinkClass(isActive('/print-shop'))}
          >
            Print Shop
          </SiteLink>
          <SiteLink
            href="/industries"
            ariaCurrent={isActive('/industries') ? 'page' : undefined}
            className={navLinkClass(isActive('/industries'))}
          >
            By industry
          </SiteLink>
          <SiteLink
            href="/guides"
            ariaCurrent={isActive('/guides') ? 'page' : undefined}
            className={navLinkClass(isActive('/guides'))}
          >
            Planning guides
          </SiteLink>
          <SiteLink
            href="/service-area"
            ariaCurrent={isActive('/service-area') ? 'page' : undefined}
            className={navLinkClass(isActive('/service-area'))}
          >
            Where we work
          </SiteLink>

          <SiteLink
            href="/quote"
            className="motion-btn-primary inline-flex items-center justify-center gap-4 bg-[#0C65B5] hover:bg-[#084B88] text-white text-[14px] font-bold px-5 h-[48px] rounded-[5px] whitespace-nowrap shrink-0"
          >
            Request a quote
            <ArrowUpRight size={15} aria-hidden="true" />
          </SiteLink>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-[4px] border border-[#DCE5EE] text-[#071D3D] hover:border-[#0C65B5] cursor-pointer transition-colors"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Collapsible Mobile Menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[#DCE5EE] bg-white max-h-[calc(100svh-104px)] overflow-y-auto"
        >
          <div className="epic-container py-6 space-y-5">
            <div>
              <SiteLink href="/services" className="block text-[15px] font-bold text-[#071D3D] mb-2">
                All services
              </SiteLink>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 pl-3 border-l border-[#DCE5EE]">
                {HEADER_SERVICES_MENU.map((item) => (
                  <SiteLink key={item.href} href={item.href} className="text-[14px] text-[#52677B]">
                    {item.label}
                  </SiteLink>
                ))}
              </div>
            </div>
            <div>
              <SiteLink href="/products" className="block text-[14px] font-bold text-[#071D3D] mb-2">
                Specific products
              </SiteLink>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-1.5 gap-x-4 pl-3 border-l border-[#DCE5EE]">
                {HEADER_PRODUCTS_MENU.map((item) => (
                  <SiteLink key={item.href} href={item.href} className="text-[13px] text-[#52677B]">
                    {item.label}
                  </SiteLink>
                ))}
              </div>
            </div>
            <div className="border-t border-[#DCE5EE] pt-4 flex flex-col gap-3">
              <SiteLink href="/portfolio" className="text-[15px] font-bold text-[#071D3D]">Our work</SiteLink>
              <SiteLink href="/print-shop" className="text-[15px] font-bold text-[#071D3D]">Print Shop</SiteLink>
              <SiteLink href="/industries" className="text-[15px] font-bold text-[#071D3D]">By industry</SiteLink>
              <SiteLink href="/guides" className="text-[15px] font-bold text-[#071D3D]">Planning guides</SiteLink>
              <SiteLink href="/service-area" className="text-[15px] font-bold text-[#071D3D]">Where we work</SiteLink>
              <SiteLink href="/about" className="text-[15px] font-bold text-[#071D3D]">About Epic</SiteLink>
            </div>
            <SiteLink
              href="/quote"
              className="w-full inline-flex items-center justify-center gap-2 bg-[#0C65B5] text-white text-[14px] font-bold h-[48px] rounded-[5px]"
            >
              Request a quote
              <ArrowUpRight size={15} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>
      )}
    </header>
  );
}
