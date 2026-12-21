import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { IMAGE_MANIFEST } from '../config/ImageManifest';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';

interface HeaderProps {
  emblemSrc: string;
  onEmblemError: () => void;
  emblemFailed: boolean;
  onMenuOpenChange?: (open: boolean) => void;
}

export function Header({
  emblemSrc,
  onEmblemError,
  emblemFailed,
  onMenuOpenChange,
}: HeaderProps) {
  const { t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    onMenuOpenChange?.(isMenuOpen);
  }, [isMenuOpen, onMenuOpenChange]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        window.setTimeout(() => menuButtonRef.current?.focus(), 0);
        return;
      }

      if (event.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isMenuOpen]);

  const handleCloseMenu = () => {
    setIsMenuOpen(false);
    window.setTimeout(() => menuButtonRef.current?.focus(), 0);
  };

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    setIsMenuOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navLinks = [
    { id: 'halls', label: t.navigation.halls },
    { id: 'model-3d', label: t.navigation.tour3d },
    { id: 'pavilions', label: t.navigation.pavilions },
    { id: 'gallery', label: t.navigation.gallery },
    { id: 'contact', label: t.navigation.contact },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? 'border-b border-[#C9A66B]/28 bg-[#211711]/96 text-[#F8F5EF] shadow-[0_6px_28px_rgba(25,18,12,0.28)] backdrop-blur-md'
            : 'border-b border-transparent bg-gradient-to-b from-[#211711]/60 via-[#211711]/24 to-transparent text-[#F8F5EF]'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex h-[68px] w-full max-w-[1680px] items-center justify-between gap-4 px-5 sm:px-8 md:h-[78px] lg:gap-6 lg:px-[4vw] xl:px-[6vw]">
          {/* Brand Lockup — preserves original emblem & Astafyan Hall name */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap transition-opacity duration-300 hover:opacity-90 sm:gap-3.5"
            aria-label={VENUE_CONFIG.brandName}
          >
            <span
              className={`flex h-[40px] w-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] bg-[#211711] transition-colors duration-300 md:h-[44px] md:w-[44px] ${
                isScrolled
                  ? 'border border-[#C9A66B]/48'
                  : 'border border-[#E4CFA7]/42'
              }`}
            >
              {!emblemFailed ? (
                <img
                  src={emblemSrc}
                  alt={t.media.emblem.alt}
                  width={IMAGE_MANIFEST.emblem.width}
                  height={IMAGE_MANIFEST.emblem.height}
                  referrerPolicy="no-referrer"
                  onError={onEmblemError}
                  className="h-full w-full object-contain"
                />
              ) : (
                <span className="font-display text-lg font-medium text-[#E4CFA7]">
                  A
                </span>
              )}
            </span>
            <span
              lang="en"
              className="font-display text-[19px] font-medium leading-none tracking-[0.05em] text-[#F8F5EF] sm:text-[21px] xl:text-[23px]"
            >
              {VENUE_CONFIG.wordmark}
            </span>
          </a>

          {/* Desktop Navigation (lg+) */}
          <nav
            aria-label={t.navigation.ariaLabel}
            className="hidden items-center lg:flex lg:gap-4 xl:gap-7"
          >
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => handleAnchorClick(e, link.id)}
                className="editorial-link shrink-0 whitespace-nowrap py-1 text-[13px] font-normal tracking-[0.015em] text-[#F8F5EF]/90 transition-colors duration-300 hover:text-[#E4CFA7] xl:text-[13.5px] [text-shadow:0_1px_10px_rgba(25,18,12,0.35)]"
              >
                {link.label}
              </a>
            ))}

            <div className="shrink-0 pl-1">
              <LanguageSwitcher tone="light" compact />
            </div>

            <a
              href="#inquiry"
              onClick={(e) => handleAnchorClick(e, 'inquiry')}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-[2px] border border-[#C9A66B] bg-[#C9A66B] px-4 text-[13px] font-medium tracking-[0.01em] text-[#211711] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#E4CFA7] hover:bg-[#E4CFA7] xl:px-5"
            >
              {t.navigation.planVisit}
            </a>
          </nav>

          {/* Mobile & Tablet Menu Trigger */}
          <div className="flex shrink-0 items-center lg:hidden">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen(true)}
              aria-label={t.navigation.openMenu}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation-drawer"
              className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-[2px] text-[#F8F5EF] transition-colors duration-250 hover:bg-[#C9A66B]/16 hover:text-[#E4CFA7]"
            >
              <Menu className="h-6 w-6" strokeWidth={1.35} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Full-Screen Navigation Overlay */}
      {isMenuOpen && (
        <div
          ref={drawerRef}
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label={t.navigation.mobileDrawerLabel}
          className="dialog-backdrop surface-espresso fixed inset-0 z-50 flex flex-col overflow-y-auto text-[#F8F5EF] lg:hidden"
          style={{
            paddingTop: 'env(safe-area-inset-top)',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#C9A66B]/22 px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-[40px] w-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[#C9A66B]/38 bg-[#211711]">
                {!emblemFailed ? (
                  <img
                    src={emblemSrc}
                    alt={t.media.emblem.alt}
                    width={IMAGE_MANIFEST.emblem.width}
                    height={IMAGE_MANIFEST.emblem.height}
                    referrerPolicy="no-referrer"
                    onError={onEmblemError}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="font-display text-lg text-[#E4CFA7]">A</span>
                )}
              </span>
              <span
                lang="en"
                className="font-display text-[20px] font-medium tracking-[0.05em] text-[#F8F5EF]"
              >
                {VENUE_CONFIG.wordmark}
              </span>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleCloseMenu}
              aria-label={t.navigation.closeMenu}
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[2px] text-[#F8F5EF] transition-colors hover:bg-[#C9A66B]/14 hover:text-[#E4CFA7]"
            >
              <X className="h-6 w-6" strokeWidth={1.35} aria-hidden="true" />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between px-6 py-8 sm:px-8">
            <div>
              <nav
                aria-label={t.navigation.mobileLinksLabel}
                className="flex flex-col"
              >
                {navLinks.map((link) => (
                  <a
                    key={link.id}
                    href={`#${link.id}`}
                    onClick={(e) => handleAnchorClick(e, link.id)}
                    className="font-serif-hy flex min-h-[54px] items-center border-b border-[#C9A66B]/18 text-[24px] font-normal text-[#F8F5EF] transition-colors duration-250 hover:text-[#E4CFA7]"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>

              <div className="mt-8">
                <a
                  href="#inquiry"
                  onClick={(e) => handleAnchorClick(e, 'inquiry')}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[2px] bg-[#C9A66B] px-6 text-[14.5px] font-medium text-[#211711] transition-colors duration-300 hover:bg-[#E4CFA7] sm:w-auto"
                >
                  {t.navigation.planVisit}
                </a>
              </div>

              <div className="mt-7">
                <LanguageSwitcher tone="light" />
              </div>
            </div>

            <div className="space-y-5 pt-8">
              <div className="space-y-2">
                <p className="text-[13px] text-[#E4CFA7]">{t.dialog.heading}</p>
                <div className="flex flex-col gap-1">
                  {VENUE_CONFIG.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={phone.href}
                      className="inline-flex min-h-[44px] items-center gap-3 font-display text-[23px] tracking-[0.02em] tabular-nums text-[#F8F5EF] transition-colors hover:text-[#E4CFA7]"
                    >
                      <Phone
                        className="h-4 w-4 text-[#C9A66B]"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{phone.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="h-px w-full bg-[#C9A66B]/20" />

              <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#F8F5EF]/74">
                <span>{t.address}</span>
                <div className="flex items-center gap-5">
                  {VENUE_CONFIG.socials.map((social) => (
                    <a
                      key={social.id}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-link py-1 text-[#F8F5EF]/86 transition-colors hover:text-[#E4CFA7]"
                    >
                      {social.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
