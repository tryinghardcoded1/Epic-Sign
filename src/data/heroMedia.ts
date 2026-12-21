/**
 * Centralized media configuration for the Epic Signs & Graphics homepage cinematic hero.
 *
 * Uses the primary attached MP4 showcase reel (`/assets/aistudio/Epic-Signs-Cinematic__2__ed41b042.mp4`)
 * with poster frames extracted from the preview and a photographic fallback slideshow if video
 * playback is unavailable or paused under reduced motion.
 */

export interface HeroVideoSource {
  src: string;
  type: 'video/mp4' | 'video/webm';
}

export interface HeroSlide {
  id: string;
  label: string;
  detail: string;
  src: string;
  alt: string;
  objectPosition: string;
  href?: string;
}

export interface HeroMediaConfig {
  slideDurationMs: number;
  crossfadeMs: number;
  zoomScale: number;
  videoSources: HeroVideoSource[];
  videoPoster: string;
  mobilePoster: string;
  slides: HeroSlide[];
}

export const HERO_MEDIA_CONFIG: HeroMediaConfig = {
  slideDurationMs: 5000,
  crossfadeMs: 900,
  zoomScale: 1.045,
  videoSources: [
    {
      src: '/assets/aistudio/Epic-Signs-Cinematic__2__ed41b042.mp4',
      type: 'video/mp4',
    },
  ],
  videoPoster: '/images/hero-poster.webp',
  mobilePoster: '/images/hero-poster-mobile.webp',
  slides: [
    {
      id: 'wake-n-bean',
      label: 'Wake ’n Bean',
      detail: 'Illuminated storefront sign · Night installation',
      src: '/assets/aistudio/wake-n-bean-photo_17ab5bd8.webp',
      alt: 'Wake ’n Bean deli and coffee shop storefront at night with illuminated primary sign and category labels',
      objectPosition: '58% 36%',
      href: '/portfolio?project=wake-n-bean',
    },
    {
      id: 'soupreme-mobile-detailing',
      label: 'Soupreme Mobile Detailing',
      detail: 'Full commercial van wrap · Brooklyn',
      src: '/assets/aistudio/soupreme-mobile-detailing_74f059bd.webp',
      alt: 'Soupreme Mobile Detailing Sprinter van wrapped in bold red, white, and black commercial graphics on a city street',
      objectPosition: '62% 52%',
      href: '/portfolio?project=soupreme-mobile-detailing',
    },
    {
      id: 'taco-gyro',
      label: 'Taco & Gyro',
      detail: 'Channel letters, awning & window graphics',
      src: '/assets/aistudio/taco-gyro-photo_3d9be262.webp',
      alt: 'Taco & Gyro Mediterranean Grill illuminated night storefront with striped green awning and food window graphics',
      objectPosition: '54% 28%',
      href: '/portfolio?project=taco-gyro',
    },
    {
      id: 'momo-bros-food-truck',
      label: 'Momo Bros food truck',
      detail: 'Illustrated commercial wrap · The Brooklyn Way',
      src: '/assets/aistudio/momo-bros-food-truck-thumb_44089655.webp',
      alt: 'Momo Bros black food truck featuring white city skyline illustration and The Brooklyn Way lettering',
      objectPosition: '56% 46%',
      href: '/portfolio?project=momo-bros-food-truck',
    },
    {
      id: 'food-truck-chef-graphics',
      label: 'Chef-themed food truck',
      detail: 'Full custom skyline & portrait wrap · NYC',
      src: '/assets/aistudio/food-truck-chef-graphics_107d403b.webp',
      alt: 'Black NYC food truck wrapped with custom orange skyline graphics and illustrated chef portrait',
      objectPosition: '56% 36%',
      href: '/portfolio?project=food-truck-chef-graphics',
    },
  ],
};

export type HeroMediaMode = 'video' | 'slideshow';

export function resolveHeroMediaMode(
  videoSources: HeroVideoSource[],
  videoFailed: boolean,
): HeroMediaMode {
  if (!videoFailed && Array.isArray(videoSources) && videoSources.length > 0) {
    return 'video';
  }
  return 'slideshow';
}

export function getNextSlideIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return (Math.max(0, currentIndex) + 1) % totalSlides;
}

export function getPrevSlideIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return (currentIndex - 1 + totalSlides) % totalSlides;
}

export function formatSlideCounter(index: number, totalSlides: number): string {
  const safeTotal = Math.max(0, totalSlides);
  const safeCurrent = safeTotal === 0 ? 0 : (Math.max(0, index) % safeTotal) + 1;
  return `${String(safeCurrent).padStart(2, '0')} / ${String(safeTotal).padStart(2, '0')}`;
}
