import { useEffect } from 'react';

const REVEAL_SELECTOR = '.motion-reveal, .motion-stagger > *, .motion-slide-right > *';

/**
 * Bidirectional viewport-driven scroll animations across all public pages.
 * - Entrance:
 *   - Desktop (> 768px): opacity 0.35 -> 1, translateY(20px) -> 0, 550ms
 *   - Mobile (<= 768px): opacity 0.45 -> 1, translateY(12px) -> 0, 380ms
 *   - Staggered children capped at 0 / 60 / 120 / 180ms
 * - Exit:
 *   - When nearly out of viewport, fades to 0.65 with subtle 8px shift toward exit edge (250ms)
 *   - Reverses smoothly back to 1 if scroll direction reverses before complete exit
 *   - Resets to pending only once completely outside the viewport
 * - Safe fallback: elements never hide unless JS sets `data-scroll-state`.
 */
export function useScrollReveal(dependencyKey?: string): void {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const mainRoot = document.getElementById('main');
    const footerRoot = document.querySelector<HTMLElement>('footer');
    const roots = [mainRoot, footerRoot].filter((el): el is HTMLElement => Boolean(el));
    if (roots.length === 0) return;

    // Leave admin requests page static
    if (dependencyKey === '/requests') return;

    const mqReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mqReduced?.matches || typeof IntersectionObserver === 'undefined') {
      roots.forEach((root) => {
        root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR).forEach((el) => {
          el.removeAttribute('data-scroll-state');
          el.removeAttribute('data-scroll-reverse');
          el.style.removeProperty('--scroll-delay');
        });
      });
      return;
    }

    const collectTargets = (): HTMLElement[] => {
      const seen = new Set<HTMLElement>();
      const result: HTMLElement[] = [];
      for (const root of roots) {
        const list = root.querySelectorAll<HTMLElement>(REVEAL_SELECTOR);
        list.forEach((el) => {
          if (seen.has(el)) return;
          // Never attach scroll-exit transforms onto sticky/fixed bars or form fields
          const pos = window.getComputedStyle(el).position;
          if (pos === 'sticky' || pos === 'fixed') return;
          seen.add(el);
          result.push(el);
        });
      }
      return result;
    };

    const assignStaggerDelay = (el: HTMLElement) => {
      const parent = el.parentElement;
      if (
        parent &&
        (parent.classList.contains('motion-stagger') ||
          parent.classList.contains('motion-slide-right'))
      ) {
        const siblings = Array.from(parent.children);
        const idx = siblings.indexOf(el);
        const step = Math.max(0, idx) % 4;
        el.style.setProperty('--scroll-delay', `${step * 60}ms`);
      } else {
        el.style.setProperty('--scroll-delay', '0ms');
      }
    };

    const observed = new WeakSet<HTMLElement>();

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || document.documentElement.clientHeight;

        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          const state = el.getAttribute('data-scroll-state');
          const rect = entry.boundingClientRect;
          const visiblePx = entry.intersectionRect.height;

          if (!entry.isIntersecting || entry.intersectionRatio === 0) {
            // Reset only once element has completely left the viewport
            if (state && state !== 'pending-bottom' && state !== 'pending-top') {
              const exitedTop = rect.bottom <= 2 || rect.top < vh * 0.5;
              el.removeAttribute('data-scroll-reverse');
              el.setAttribute('data-scroll-state', exitedTop ? 'pending-top' : 'pending-bottom');
            }
            continue;
          }

          if (!state || state === 'pending-bottom' || state === 'pending-top') {
            el.removeAttribute('data-scroll-reverse');
            el.setAttribute('data-scroll-state', 'entered');
            continue;
          }

          const isTallElement = rect.height > vh * 1.15;
          const isNearlyOut =
            !isTallElement &&
            visiblePx > 0 &&
            visiblePx < 76 &&
            entry.intersectionRatio < 0.14;

          if (state === 'entered' && isNearlyOut) {
            const exitingTop = rect.top < vh * 0.4;
            el.removeAttribute('data-scroll-reverse');
            el.setAttribute('data-scroll-state', exitingTop ? 'exiting-top' : 'exiting-bottom');
            continue;
          }

          const hasRecovered =
            visiblePx >= 86 || entry.intersectionRatio >= 0.16 || isTallElement;
          if ((state === 'exiting-top' || state === 'exiting-bottom') && hasRecovered) {
            el.setAttribute('data-scroll-reverse', 'true');
            el.setAttribute('data-scroll-state', 'entered');
          }
        }
      },
      {
        threshold: [0, 0.04, 0.1, 0.16, 0.25],
        rootMargin: '0px',
      },
    );

    const registerElements = (isInitialPass: boolean) => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const targets = collectTargets();

      for (const el of targets) {
        if (observed.has(el)) continue;
        observed.add(el);
        assignStaggerDelay(el);

        const rect = el.getBoundingClientRect();
        if (isInitialPass && rect.top < vh * 0.94 && rect.bottom > 24) {
          el.setAttribute('data-scroll-state', 'entered');
        } else if (rect.bottom <= 24) {
          el.setAttribute('data-scroll-state', 'pending-top');
        } else {
          el.setAttribute('data-scroll-state', 'pending-bottom');
        }

        observer.observe(el);
      }
    };

    registerElements(true);

    // Watch for dynamic additions (e.g. "Show more projects", filter updates) inside <main>
    const mutationObserver =
      mainRoot && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            registerElements(false);
          })
        : null;

    if (mutationObserver && mainRoot) {
      mutationObserver.observe(mainRoot, { childList: true, subtree: true });
    }

    const onReducedMotionChange = () => {
      if (mqReduced?.matches) {
        observer.disconnect();
        mutationObserver?.disconnect();
        collectTargets().forEach((el) => {
          el.removeAttribute('data-scroll-state');
          el.removeAttribute('data-scroll-reverse');
        });
      }
    };

    mqReduced?.addEventListener('change', onReducedMotionChange);

    return () => {
      observer.disconnect();
      mutationObserver?.disconnect();
      mqReduced?.removeEventListener('change', onReducedMotionChange);
    };
  }, [dependencyKey]);
}
