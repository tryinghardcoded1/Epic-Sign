/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Component, useEffect, type ErrorInfo, type ReactNode } from 'react';
import { RouterProvider, useRouter } from './components/RouterContext';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { PrintShopPage } from './pages/PrintShopPage';
import { QuotePage } from './pages/QuotePage';
import { RequestsPage } from './pages/RequestsPage';
import { ServiceDetailPage, ServicesIndexPage } from './pages/ServicesPages';
import {
  ProductDetailPage,
  ProductsIndexPage,
  ServiceAreaDetailPage,
  ServiceAreaIndexPage,
} from './pages/ProductsAndAreasPages';
import { IndustriesIndexPage, IndustryDetailPage } from './pages/IndustriesPages';
import {
  CaseStudiesIndexPage,
  CaseStudyDetailPage,
  GuideDetailPage,
  GuidesIndexPage,
  NotFoundPage,
} from './pages/CaseStudiesAndGuidesPages';
import { SERVICES_DATA } from './data/servicesData';
import { PRODUCTS_DATA, SERVICE_AREAS_DATA } from './data/productsAndAreasData';
import { INDUSTRIES_DATA } from './data/industriesData';
import { CASE_STUDIES, GUIDES } from './data/caseStudiesAndGuidesData';
import { testConnection } from './lib/firebase';
import { loadPublicCloudMedia, useMediaVersion } from './lib/mediaStorage';
import { useScrollReveal } from './utils/useScrollReveal';

class AppErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#EEF5F9] p-6">
          <div className="bg-white border border-[#DCE5EE] rounded-[4px] p-8 max-w-[460px] text-center space-y-4">
            <h1 className="text-[22px] font-bold text-[#071D3D]">Something went wrong</h1>
            <p className="text-[14px] text-[#52677B]">
              Please refresh the page to continue browsing Epic Signs &amp; Graphics.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-[42px] px-5 bg-[#0C65B5] text-white text-[13px] font-bold rounded-[4px] cursor-pointer"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function RouteView() {
  const { pathname } = useRouter();
  useMediaVersion();
  useScrollReveal(pathname);

  if (pathname === '/') return <HomePage />;
  if (pathname === '/about') return <AboutPage />;
  if (pathname === '/portfolio') return <PortfolioPage />;
  if (pathname === '/print-shop') return <PrintShopPage />;
  if (pathname === '/quote') return <QuotePage />;
  if (pathname === '/requests') return <RequestsPage />;

  if (pathname === '/services') return <ServicesIndexPage />;
  const matchedService = SERVICES_DATA.find((s) => s.path === pathname);
  if (matchedService) return <ServiceDetailPage service={matchedService} />;

  if (pathname === '/products') return <ProductsIndexPage />;
  const matchedProduct = PRODUCTS_DATA.find((p) => p.path === pathname);
  if (matchedProduct) return <ProductDetailPage product={matchedProduct} />;

  if (pathname === '/industries') return <IndustriesIndexPage />;
  const matchedIndustry = INDUSTRIES_DATA.find((i) => i.path === pathname);
  if (matchedIndustry) return <IndustryDetailPage industry={matchedIndustry} />;

  if (pathname === '/service-area') return <ServiceAreaIndexPage />;
  const matchedArea = SERVICE_AREAS_DATA.find((a) => a.path === pathname);
  if (matchedArea) return <ServiceAreaDetailPage area={matchedArea} />;

  if (pathname === '/case-studies') return <CaseStudiesIndexPage />;
  const matchedStudy = CASE_STUDIES.find((c) => c.path === pathname);
  if (matchedStudy) return <CaseStudyDetailPage study={matchedStudy} />;

  if (pathname === '/guides') return <GuidesIndexPage />;
  const matchedGuide = GUIDES.find((g) => g.slug && g.path === pathname);
  if (matchedGuide) return <GuideDetailPage guide={matchedGuide} />;

  return <NotFoundPage />;
}

export default function App() {
  useEffect(() => {
    void testConnection();
    void loadPublicCloudMedia();
  }, []);

  return (
    <AppErrorBoundary>
      <RouterProvider>
        <div className="min-h-screen flex flex-col bg-white text-[#071D3D]">
          <SiteHeader />
          <div className="flex-1">
            <RouteView />
          </div>
          <SiteFooter />
        </div>
      </RouterProvider>
    </AppErrorBoundary>
  );
}
