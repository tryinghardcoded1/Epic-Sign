import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ROUTE_MAP } from '../data/routes';

interface RouterValue {
  pathname: string;
  search: string;
  hash: string;
  navigate: (href: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

function normalizePathname(rawPath: string): string {
  if (!rawPath || rawPath === '/') return '/';
  return rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;
}

function syncDocumentMeta(pathname: string): void {
  const meta = ROUTE_MAP.get(pathname);
  if (meta) {
    document.title = meta.title;
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', meta.description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', meta.title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', meta.description);
  } else {
    document.title = 'Page not found | Epic Signs & Graphics';
  }
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [loc, setLoc] = useState(() => ({
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  }));

  useEffect(() => {
    syncDocumentMeta(loc.pathname);
  }, [loc.pathname]);

  useEffect(() => {
    const onPopState = () => {
      const next = {
        pathname: normalizePathname(window.location.pathname),
        search: window.location.search,
        hash: window.location.hash,
      };
      setLoc(next);
      if (next.hash) {
        const target = document.getElementById(next.hash.slice(1));
        if (target) {
          requestAnimationFrame(() => target.scrollIntoView());
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((href: string, options?: { replace?: boolean }) => {
    if (!href) return;
    if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('tel:')) {
      return;
    }
    const url = new URL(href, window.location.origin);
    const nextPath = normalizePathname(url.pathname);
    const nextSearch = url.search;
    const nextHash = url.hash;
    const full = `${nextPath}${nextSearch}${nextHash}`;

    const isSamePageHashJump =
      nextPath === normalizePathname(window.location.pathname) &&
      nextSearch === window.location.search &&
      Boolean(nextHash);

    if (options?.replace) {
      window.history.replaceState({}, '', full);
    } else if (
      nextPath !== normalizePathname(window.location.pathname) ||
      nextSearch !== window.location.search ||
      nextHash !== window.location.hash
    ) {
      window.history.pushState({}, '', full);
    }

    setLoc({ pathname: nextPath, search: nextSearch, hash: nextHash });

    if (nextHash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(nextHash.slice(1));
        if (el) {
          el.scrollIntoView({ behavior: isSamePageHashJump ? 'auto' : 'auto' });
          if (nextHash === '#main') {
            el.focus({ preventScroll: true });
          }
        }
      });
    } else if (!isSamePageHashJump) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  return (
    <RouterContext.Provider value={{ ...loc, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterValue {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used inside RouterProvider');
  return ctx;
}

/**
 * Standard root-relative <a> link wired to History API navigation for instant transitions
 * while preserving authentic href attributes, right-click open-in-tab, and crawlability.
 */
export function SiteLink({
  href,
  className,
  children,
  onClick,
  ariaCurrent,
  ariaLabel,
  id,
  tabIndex,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
  ariaCurrent?: React.AriaAttributes['aria-current'];
  ariaLabel?: string;
  id?: string;
  tabIndex?: number;
}) {
  const { navigate } = useRouter();
  return (
    <a
      id={id}
      href={href}
      tabIndex={tabIndex}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
      className={className}
      onClick={(e) => {
        if (onClick) onClick(e);
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        ) {
          return;
        }
        e.preventDefault();
        navigate(href);
      }}
    >
      {children}
    </a>
  );
}
