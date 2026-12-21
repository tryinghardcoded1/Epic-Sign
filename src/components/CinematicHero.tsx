import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { HERO_MEDIA_CONFIG, resolveHeroMediaMode } from '../data/heroMedia';
import {
  getActiveCloudHeroVideo,
  subscribeMediaUpdates,
  type CloudHeroMediaRecord,
} from '../lib/mediaStorage';
import { SiteLink } from './RouterContext';

export function CinematicHero() {
  const { videoSources, videoPoster, mobilePoster } = HERO_MEDIA_CONFIG;
  const [cloudVideo, setCloudVideo] = useState<CloudHeroMediaRecord | null>(() =>
    getActiveCloudHeroVideo(),
  );
  const [sourceIndex, setSourceIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState(false);

  const initialReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

  const [isPaused, setIsPaused] = useState(initialReducedMotion);

  const heroSectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const manualPausedRef = useRef(initialReducedMotion);
  const reducedMotionRef = useRef(initialReducedMotion);
  const isInViewRef = useRef(true);
  const isTabVisibleRef = useRef(
    typeof document !== 'undefined' ? !document.hidden : true,
  );

  useEffect(() => {
    const unsub = subscribeMediaUpdates(() => {
      const next = getActiveCloudHeroVideo();
      setCloudVideo(next);
      if (next) {
        setSourceIndex(0);
        setVideoFailed(false);
        setVideoReady(false);
        setIsAutoplayBlocked(false);
      }
    });
    return unsub;
  }, []);

  const effectiveVideoSources = useMemo(() => {
    if (!cloudVideo) return videoSources;
    const deduped = videoSources.filter((s) => s.src !== cloudVideo.downloadUrl);
    return [{ src: cloudVideo.downloadUrl, type: cloudVideo.mimeType }, ...deduped];
  }, [cloudVideo, videoSources]);

  const activeSource = effectiveVideoSources[sourceIndex] || effectiveVideoSources[0];
  const activeSrc = activeSource?.src || '';
  const mediaMode = resolveHeroMediaMode(effectiveVideoSources, videoFailed);
  const showVideo = mediaMode === 'video' && Boolean(activeSrc);

  const attemptPlay = useCallback((el: HTMLVideoElement) => {
    el.muted = true;
    el.defaultMuted = true;
    el.setAttribute('playsinline', 'true');
    el.setAttribute('webkit-playsinline', 'true');

    if (!el.paused && !el.ended && el.readyState >= 2) {
      setIsAutoplayBlocked(false);
      setIsPaused(false);
      setVideoReady(true);
      return;
    }

    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setIsAutoplayBlocked(false);
          setIsPaused(false);
          setVideoReady(true);
        })
        .catch((err: unknown) => {
          const errName =
            err && typeof err === 'object' && 'name' in err
              ? String((err as { name?: string }).name)
              : '';
          if (errName === 'AbortError') return;
          // Autoplay blocked by browser policy or battery saver: show poster + 1-tap play button
          setIsAutoplayBlocked(true);
          setIsPaused(true);
        });
    }
  }, []);

  const syncPlayback = useCallback(() => {
    const el = videoRef.current;
    if (!showVideo || !el) return;

    const shouldPlay =
      !manualPausedRef.current &&
      !reducedMotionRef.current &&
      isInViewRef.current &&
      isTabVisibleRef.current;

    if (!shouldPlay) {
      el.pause();
      if (manualPausedRef.current || reducedMotionRef.current) {
        setIsPaused(true);
      }
      return;
    }

    if (isAutoplayBlocked) return;
    attemptPlay(el);
  }, [showVideo, isAutoplayBlocked, attemptPlay]);

  // Keep muted/inline attributes synced & respond to reduced motion, tab visibility, and viewport visibility
  useEffect(() => {
    const el = videoRef.current;
    if (el) {
      el.muted = true;
      el.defaultMuted = true;
      el.setAttribute('playsinline', 'true');
      el.setAttribute('webkit-playsinline', 'true');
    }

    const mqReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onReducedChange = () => {
      const reduced = Boolean(mqReduced?.matches);
      reducedMotionRef.current = reduced;
      if (reduced) {
        manualPausedRef.current = true;
        setIsPaused(true);
        videoRef.current?.pause();
      }
    };
    mqReduced?.addEventListener('change', onReducedChange);

    const onVisibilityChange = () => {
      isTabVisibleRef.current = !document.hidden;
      syncPlayback();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && heroSectionRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isInViewRef.current = entry.isIntersecting && entry.intersectionRatio > 0.04;
          syncPlayback();
        },
        { threshold: [0, 0.05] },
      );
      observer.observe(heroSectionRef.current);
    }

    // Initial playback sync
    syncPlayback();

    return () => {
      mqReduced?.removeEventListener('change', onReducedChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      observer?.disconnect();
    };
  }, [showVideo, activeSrc, syncPlayback]);

  const handleVideoError = () => {
    if (sourceIndex + 1 < effectiveVideoSources.length) {
      setSourceIndex((idx) => idx + 1);
      setVideoReady(false);
      return;
    }
    setVideoFailed(true);
    setVideoReady(false);
  };

  const handleTogglePlayback = () => {
    const el = videoRef.current;
    if (!showVideo || !el) return;

    if (isPaused || isAutoplayBlocked || el.paused) {
      manualPausedRef.current = false;
      setIsAutoplayBlocked(false);
      setIsPaused(false);
      attemptPlay(el);
    } else {
      manualPausedRef.current = true;
      setIsPaused(true);
      el.pause();
    }
  };

  return (
    <section
      ref={heroSectionRef}
      aria-label="Featured Epic Signs projects"
      data-testid="cinematic-hero"
      data-media-mode={mediaMode}
      data-paused={isPaused ? 'true' : 'false'}
      data-autoplay-blocked={isAutoplayBlocked ? 'true' : 'false'}
      className="billboard-hero relative isolate bg-[#03162E] text-white overflow-hidden"
    >
      {/* Background Media Reel (visible on desktop, tablet, and mobile) */}
      <div className="billboard-reel" aria-hidden="true">
        <picture className="block w-full h-full">
          <source media="(max-width:790px)" srcSet={mobilePoster} />
          <img
            src={videoPoster}
            alt=""
            width={1920}
            height={1080}
            fetchPriority="high"
            referrerPolicy="no-referrer"
            className="billboard-media block w-full h-full object-cover"
          />
        </picture>

        {showVideo && (
          <video
            key={activeSrc}
            ref={videoRef}
            id="heroFilm"
            src={activeSrc}
            poster={videoPoster}
            autoPlay={!isPaused}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            tabIndex={-1}
            {...({ 'webkit-playsinline': 'true' } as Record<string, string>)}
            onLoadedData={() => {
              const el = videoRef.current;
              if (!el) return;
              if (!manualPausedRef.current && !reducedMotionRef.current && !isAutoplayBlocked) {
                attemptPlay(el);
                if (!el.paused) {
                  setVideoReady(true);
                }
              }
            }}
            onPlaying={() => {
              setIsAutoplayBlocked(false);
              setVideoReady(true);
            }}
            onCanPlay={() => {
              const el = videoRef.current;
              if (!el) return;
              if (!manualPausedRef.current && !reducedMotionRef.current && !isAutoplayBlocked && isInViewRef.current) {
                attemptPlay(el);
                setVideoReady(true);
              }
            }}
            onTimeUpdate={() => {
              if (!videoReady && videoRef.current && !videoRef.current.paused) {
                setVideoReady(true);
              }
            }}
            onError={handleVideoError}
            className={`billboard-media billboard-video block w-full h-full object-cover ${
              videoReady ? 'is-ready' : ''
            }`}
          />
        )}
      </div>

      {/* Measured Directional Scrim for WCAG AA Contrast across Video Frames */}
      <div className="billboard-shade" aria-hidden="true" />

      {/* Main Hero Content Container */}
      <div className="epic-container billboard-wrap relative z-10 flex items-center">
        <div className="max-w-[740px]">
          <div className="hero-enter hero-enter-d1 flex items-center gap-3.5 text-[12px] sm:text-[14px] font-bold uppercase tracking-[0.14em] text-[#B9E3FF] mb-5 sm:mb-6 lg:mb-8">
            <span className="inline-block w-[34px] sm:w-[42px] h-[3px] bg-[#50C3FA] shrink-0" aria-hidden="true" />
            <span>SIGNS. GRAPHICS. POSSIBILITIES.</span>
          </div>

          <h1 className="hero-enter hero-enter-d2 font-display font-bold text-white text-[clamp(34px,6vw,96px)] leading-[0.97] tracking-[-0.045em] mb-5 sm:mb-6 lg:mb-8">
            <span className="block">Custom Signs.</span>
            <span className="block">Vehicle Wraps.</span>
            <span className="block">Graphics That</span>
            <span className="block text-[#56C5FF]">Get You Seen.</span>
          </h1>

          <p className="hero-enter hero-enter-d3 text-[16px] sm:text-[19px] lg:text-[22px] leading-[1.5] text-[#E0ECF7] max-w-[560px] mb-7 sm:mb-8 lg:mb-10">
            Design, production and installation across NYC, Long Island and Central NJ.
          </p>

          <div className="hero-enter hero-enter-d4 flex flex-wrap items-center gap-5 sm:gap-8">
            <SiteLink
              href="/quote"
              className="motion-btn-primary inline-flex items-center justify-between gap-6 sm:gap-10 bg-[#0C65B5] hover:bg-[#084B88] text-white text-[15px] lg:text-[18px] font-bold px-6 lg:px-7 min-h-[52px] lg:min-h-[62px] rounded-[5px] whitespace-nowrap shrink-0"
            >
              <span>Request a Quote</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </SiteLink>

            <SiteLink
              href="/portfolio"
              className="motion-link-arrow inline-flex items-center gap-3 text-[15px] lg:text-[18px] font-bold text-white hover:text-[#8EDEFE] border-b border-[#C6DAEF] hover:border-[#8EDEFE] py-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore Our Work</span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </SiteLink>
          </div>
        </div>

        {/* Accessible Play / Pause Control (Desktop & Mobile) */}
        {showVideo && (
          <div className="flex items-center absolute top-4 right-0 md:top-auto md:bottom-[12%] md:right-2 xl:right-0 z-20">
            <button
              id="pause"
              type="button"
              onClick={handleTogglePlayback}
              aria-controls="heroFilm"
              aria-pressed={isPaused}
              aria-label={
                isAutoplayBlocked
                  ? 'Play background video'
                  : isPaused
                    ? 'Play background video'
                    : 'Pause background video'
              }
              className={
                isAutoplayBlocked
                  ? 'inline-flex items-center gap-2 h-[42px] px-4 rounded-full border border-white/75 bg-[#03162E]/75 hover:bg-[#0C65B5] text-white text-[13px] font-bold cursor-pointer transition-colors'
                  : 'w-[42px] h-[42px] md:w-[46px] md:h-[46px] rounded-full border border-white/70 bg-[#03162E]/65 hover:bg-[#0C65B5] text-white inline-flex items-center justify-center cursor-pointer transition-colors'
              }
            >
              {isPaused || isAutoplayBlocked ? (
                <>
                  <Play size={17} aria-hidden="true" />
                  {isAutoplayBlocked && <span>Play video</span>}
                </>
              ) : (
                <Pause size={17} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
