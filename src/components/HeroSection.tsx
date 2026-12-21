import { useCallback, useEffect, useRef, useState } from 'react';
import {
  HERO_SLIDES,
  IMAGE_MANIFEST,
  type ImageAssetKey,
} from '../config/ImageManifest';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { type ResolvedImagesMap } from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { HeroSliderControls } from './HeroSlider';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface HeroSectionProps {
  images: ResolvedImagesMap;
  failedKeys: ImageAssetKey[];
  onAssetError: (key: ImageAssetKey) => void;
}

const SWIPE_THRESHOLD_PX = 44;

export function HeroSection({
  images,
  failedKeys,
  onAssetError,
}: HeroSectionProps) {
  const { t } = useLanguage();
  const [currentIndex, setCurrentIndex] = useState(0);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);

  const totalSlides = HERO_SLIDES.length;

  // Minimal desktop-only scroll parallax (respects prefers-reduced-motion)
  useEffect(() => {
    const el = parallaxRef.current;
    if (!el || typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    let rafId = 0;
    const update = () => {
      rafId = 0;
      if (window.innerWidth < 768) {
        el.style.transform = 'translate3d(0, 0, 0)';
        return;
      }
      const offset = Math.min(window.scrollY * 0.14, 96);
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    pointerStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const start = pointerStartRef.current;
    pointerStartRef.current = null;
    const touch = event.changedTouches[0];
    if (!start || !touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (
      Math.abs(deltaX) > SWIPE_THRESHOLD_PX &&
      Math.abs(deltaX) > Math.abs(deltaY) * 1.25
    ) {
      if (deltaX < 0) {
        goToNext();
      } else {
        goToPrevious();
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (event.key === 'ArrowLeft') {
      goToPrevious();
    } else if (event.key === 'ArrowRight') {
      goToNext();
    }
  };

  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isFloralsSlide = HERO_SLIDES[currentIndex]?.assetKey === 'florals';

  return (
    <section
      id="top"
      aria-label={VENUE_CONFIG.wordmark}
      tabIndex={-1}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onKeyDown={handleKeyDown}
      className="relative flex h-[100svh] min-h-[600px] max-h-[960px] w-full flex-col justify-end overflow-hidden bg-[#211711]"
    >
      {/* Full-bleed crossfade photography stack with subtle parallax & 14s zoom */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 will-change-transform"
      >
        {HERO_SLIDES.map((slide, index) => {
          const entry = IMAGE_MANIFEST[slide.assetKey];
          const isActive = index === currentIndex;
          const isFailed = failedKeys.includes(slide.assetKey);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0'
              }`}
            >
              {!isFailed ? (
                <ResponsiveVenueImage
                  assetKey={slide.assetKey}
                  src={images[slide.assetKey]}
                  alt={t.media[slide.assetKey].alt}
                  sizes="100vw"
                  loading={index === 0 ? 'eager' : 'lazy'}
                  decoding={index === 0 ? 'sync' : 'async'}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  onError={() => onAssetError(slide.assetKey)}
                  className={`h-full w-full select-none object-cover ${slide.positionClass} ${
                    isActive ? 'hero-ken-burns' : ''
                  }`}
                  draggable={false}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#211711]">
                  <span className="font-display text-lg tracking-wide text-[#E4CFA7]/70">
                    {entry.originalFilename}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Subtle top veil strictly behind transparent navigation */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-36"
        style={{
          background:
            'linear-gradient(180deg, rgba(33, 23, 17, 0.68) 0%, rgba(33, 23, 17, 0.24) 56%, rgba(33, 23, 17, 0) 100%)',
        }}
      />

      {/* Localized lower dark espresso scrim — keeps the central chandelier luminous */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] transition-opacity duration-500 ${
          isFloralsSlide ? 'hero-scrim-florals' : 'hero-scrim-hall'
        }`}
      />

      {/* Foreground editorial content */}
      <div className="relative z-[3] mx-auto flex w-full max-w-[1680px] flex-col justify-between gap-5 px-5 pb-[max(5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:px-8 sm:gap-6 md:flex-row md:items-end md:gap-10 md:px-[7vw] md:pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] lg:pb-[max(3.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-[780px]">
          <div
            aria-hidden="true"
            className="hero-entrance mb-4 h-px w-14 bg-[#C9A66B]"
          />

          <h1
            lang="en"
            className="hero-entrance font-display text-[clamp(44px,8vw,118px)] font-medium leading-[0.94] tracking-[-0.015em] text-[#F8F5EF] [text-wrap:balance] [text-shadow:0_2px_26px_rgba(25,18,12,0.48)]"
          >
            {VENUE_CONFIG.wordmark}
          </h1>

          <p className="hero-entrance-delay-1 mt-3 max-w-[34ch] font-serif-hy text-[clamp(18px,2.2vw,28px)] font-normal leading-[1.32] text-[#E4CFA7] sm:mt-4 [text-shadow:0_1px_14px_rgba(25,18,12,0.55)]">
            {t.hero.subtitle}
          </p>

          <p className="hero-entrance-delay-2 mt-2 max-w-[44ch] text-[14.5px] font-normal leading-[1.6] text-[#F8F5EF]/92 sm:mt-2.5 sm:text-[16.5px] [text-shadow:0_1px_12px_rgba(25,18,12,0.48)]">
            {t.hero.description}
          </p>

          <div className="hero-entrance-delay-3 mt-6 flex flex-col items-stretch gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
            <a
              href="#model-3d"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('model-3d');
              }}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] bg-[#C9A66B] px-6 text-center text-[13.5px] font-medium tracking-[0.01em] text-[#211711] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#E4CFA7] active:bg-[#d8be8f] sm:shrink-0 sm:whitespace-nowrap sm:px-7 sm:text-[14px]"
            >
              {t.hero.primaryAction}
            </a>

            <a
              href="#inquiry"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('inquiry');
              }}
              className="inline-flex min-h-[48px] items-center justify-center rounded-[2px] border border-[#F8F5EF]/68 bg-[#211711]/38 px-6 text-center text-[13.5px] font-normal tracking-[0.01em] text-[#F8F5EF] backdrop-blur-[2px] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#E4CFA7] hover:bg-[#211711]/62 hover:text-[#E4CFA7] sm:shrink-0 sm:whitespace-nowrap sm:px-7 sm:text-[14px]"
            >
              {t.hero.secondaryAction}
            </a>
          </div>
        </div>

        <div className="hero-entrance-delay-3 shrink-0 self-start md:self-end md:pb-1.5">
          <HeroSliderControls
            currentIndex={currentIndex}
            totalSlides={totalSlides}
            onPrevious={goToPrevious}
            onNext={goToNext}
          />
        </div>
      </div>
    </section>
  );
}
