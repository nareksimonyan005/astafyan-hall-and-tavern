import { useCallback, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  IMAGE_MANIFEST,
  type GalleryPlate,
  type ImageAssetKey,
} from '../config/ImageManifest';
import { type ResolvedImagesMap } from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface GalleryLightboxProps {
  plates: GalleryPlate[];
  activeIndex: number | null;
  images: ResolvedImagesMap;
  failedKeys: ImageAssetKey[];
  onAssetError: (key: ImageAssetKey) => void;
  onChangeIndex: (index: number) => void;
  onClose: () => void;
}

const SWIPE_THRESHOLD_PX = 44;

export function GalleryLightbox({
  plates,
  activeIndex,
  images,
  failedKeys,
  onAssetError,
  onChangeIndex,
  onClose,
}: GalleryLightboxProps) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const isOpen =
    activeIndex !== null && activeIndex >= 0 && activeIndex < plates.length;
  const total = plates.length;

  const goPrevious = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex - 1 + total) % total);
  }, [activeIndex, onChangeIndex, total]);

  const goNext = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex + 1) % total);
  }, [activeIndex, onChangeIndex, total]);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 25);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goPrevious();
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        goNext();
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        onChangeIndex(0);
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        onChangeIndex(total - 1);
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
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

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose, goPrevious, goNext, onChangeIndex, total]);

  if (!isOpen || activeIndex === null) return null;

  const currentPlate = plates[activeIndex];
  const entry = IMAGE_MANIFEST[currentPlate.assetKey];
  const localized = t.media[currentPlate.assetKey];
  const sectionLabel =
    currentPlate.section === 'halls'
      ? t.hallsSection.heading
      : t.pavilionsSection.heading;
  const isFailed = failedKeys.includes(currentPlate.assetKey);
  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');
  const progressRatio = (activeIndex + 1) / total;

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    const touch = event.touches[0];
    if (!touch) return;
    pointerStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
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
        goNext();
      } else {
        goPrevious();
      }
    }
  };

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={t.lightbox.dialogLabel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="dialog-backdrop fixed inset-0 z-50 flex flex-col justify-between bg-[#191715]/96 text-[#F8F5EF] backdrop-blur-[3px]"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-8 md:px-[5vw]">
        <div className="flex min-w-0 items-center gap-3 text-[13px] text-[#E4CFA7]">
          <span className="truncate">{sectionLabel}</span>
          <span aria-hidden="true" className="text-[#C9A66B]/50">
            ·
          </span>
          <span className="shrink-0 font-display text-[15px] tracking-[0.06em] tabular-nums text-[#F8F5EF]/90">
            {formattedCurrent}
            <span className="mx-1 text-[#C9A66B]/65">/</span>
            <span className="text-[#F8F5EF]/55">{formattedTotal}</span>
          </span>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t.lightbox.closeLabel}
          className="inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[3px] border border-[#F8F5EF]/24 text-[#F8F5EF] transition-colors duration-200 hover:border-[#C9A66B] hover:text-[#E4CFA7]"
        >
          <X className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-2 sm:px-14 md:px-20"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <button
          type="button"
          onClick={goPrevious}
          aria-label={t.lightbox.previousLabel}
          className="hidden h-[48px] w-[48px] items-center justify-center rounded-[3px] border border-[#F8F5EF]/24 bg-[#191715]/60 text-[#F8F5EF] transition-colors duration-200 hover:border-[#C9A66B] hover:text-[#E4CFA7] sm:absolute sm:left-4 sm:inline-flex md:left-7"
        >
          <ChevronLeft className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
        </button>

        <div
          key={currentPlate.id}
          className="dialog-panel flex max-h-full max-w-full items-center justify-center"
        >
          {!isFailed ? (
            <ResponsiveVenueImage
              assetKey={currentPlate.assetKey}
              src={images[currentPlate.assetKey]}
              alt={localized.alt}
              sizes="(max-width: 639px) 96vw, 88vw"
              loading="eager"
              decoding="async"
              draggable={false}
              onError={() => onAssetError(currentPlate.assetKey)}
              className="max-h-[70svh] h-auto w-auto max-w-full select-none rounded-[2px] object-contain md:max-h-[74svh]"
            />
          ) : (
            <div className="flex h-64 w-80 items-center justify-center rounded-[2px] border border-[#C9A66B]/28 bg-[#211711] text-[#E4CFA7]">
              <span className="font-display text-lg">
                {entry.originalFilename}
              </span>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label={t.lightbox.nextLabel}
          className="hidden h-[48px] w-[48px] items-center justify-center rounded-[3px] border border-[#F8F5EF]/24 bg-[#191715]/60 text-[#F8F5EF] transition-colors duration-200 hover:border-[#C9A66B] hover:text-[#E4CFA7] sm:absolute sm:right-4 sm:inline-flex md:right-7"
        >
          <ChevronRight className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
        </button>
      </div>

      <div className="px-5 pb-6 pt-4 sm:px-8 md:px-[5vw]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] font-normal text-[#F8F5EF]/92">
            {localized.caption}
          </p>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <div
              className="relative h-px w-28 overflow-hidden bg-[#F8F5EF]/22 sm:w-36"
              aria-hidden="true"
            >
              <div
                className="absolute inset-0 origin-left bg-[#C9A66B] transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `scaleX(${progressRatio})` }}
              />
            </div>

            <div className="flex items-center gap-2 sm:hidden">
              <button
                type="button"
                onClick={goPrevious}
                aria-label={t.lightbox.previousLabel}
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[3px] border border-[#F8F5EF]/28 text-[#F8F5EF] transition-colors hover:border-[#C9A66B] hover:text-[#E4CFA7]"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label={t.lightbox.nextLabel}
                className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[3px] border border-[#F8F5EF]/28 text-[#F8F5EF] transition-colors hover:border-[#C9A66B] hover:text-[#E4CFA7]"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
