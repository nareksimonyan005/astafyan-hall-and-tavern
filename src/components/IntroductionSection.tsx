import { useEffect, useRef, useState } from 'react';
import { IMAGE_MANIFEST } from '../config/ImageManifest';
import { useLanguage } from '../i18n/LanguageContext';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface IntroductionSectionProps {
  floralsSrc: string;
  floralsFailed: boolean;
  onFloralsError: () => void;
  onOpenContactDialog: (triggerEl: HTMLElement | null) => void;
}

export function IntroductionSection({
  floralsSrc,
  floralsFailed,
  onFloralsError,
  onOpenContactDialog,
}: IntroductionSectionProps) {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const actionButtonRef = useRef<HTMLButtonElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="hall-intro"
      ref={sectionRef}
      aria-labelledby="intro-heading"
      className="on-light surface-pearl-marble relative scroll-mt-[76px] overflow-hidden text-[#29221D]"
    >
      {/* Discreet architectural arch outline echoing the venue's classical windows */}
      <svg
        aria-hidden="true"
        viewBox="0 0 320 440"
        fill="none"
        className="pointer-events-none absolute -right-24 top-1/2 hidden h-[480px] w-[350px] -translate-y-1/2 text-[#C9A66B] opacity-[0.07] lg:block"
      >
        <path
          d="M24 440V176C24 92 85 24 160 24C235 24 296 92 296 176V440"
          stroke="currentColor"
          strokeWidth="1.25"
        />
        <path
          d="M52 440V182C52 112 100 56 160 56C220 56 268 112 268 182V440"
          stroke="currentColor"
          strokeWidth="0.75"
        />
        <line x1="160" y1="56" x2="160" y2="182" stroke="currentColor" strokeWidth="0.75" />
      </svg>

      <div className="relative mx-auto max-w-[1440px] px-6 py-16 sm:px-8 md:px-[7vw] md:py-22 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-16 xl:gap-20">
          <figure
            className={`reveal-item lg:col-span-7 ${
              isVisible ? 'is-visible' : ''
            }`}
          >
            <div className="group aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#E8DED0]">
              {!floralsFailed ? (
                <ResponsiveVenueImage
                  assetKey="florals"
                  src={floralsSrc}
                  alt={t.media.florals.alt}
                  sizes="(max-width: 1023px) 92vw, 54vw"
                  loading="lazy"
                  decoding="async"
                  onError={onFloralsError}
                  className="h-full w-full object-cover object-[50%_46%] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:group-hover:scale-[1.022]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#211711]/8 text-[#7C5E32]">
                  <span className="font-display text-base">
                    {IMAGE_MANIFEST.florals.originalFilename}
                  </span>
                </div>
              )}
            </div>
          </figure>

          <div
            className={`reveal-item lg:col-span-5 ${
              isVisible ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: isVisible ? '100ms' : '0ms' }}
          >
            <div
              aria-hidden="true"
              className={`champagne-rule mb-7 h-px w-14 bg-[#C9A66B] ${
                isVisible ? 'is-visible' : ''
              }`}
            />

            <h2
              id="intro-heading"
              className="font-serif-hy text-[clamp(28px,3.1vw,44px)] font-normal leading-[1.24] text-[#211711] [text-wrap:balance]"
            >
              {t.intro.heading}
            </h2>

            <p className="mt-6 max-w-[38ch] text-[15.5px] font-normal leading-[1.85] text-[#29221D]/82 md:text-[16.5px]">
              {t.intro.description}
            </p>

            <div className="mt-9">
              <button
                ref={actionButtonRef}
                type="button"
                onClick={() => onOpenContactDialog(actionButtonRef.current)}
                className="editorial-underline min-h-[44px] py-2 text-[14.5px] font-medium text-[#7C5E32] transition-colors duration-300 hover:text-[#211711]"
              >
                {t.intro.action}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
