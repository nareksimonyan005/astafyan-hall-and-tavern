import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  GALLERY_PLATES,
  type GalleryFilterId,
  type GalleryPlate,
  type ImageAssetKey,
} from '../config/ImageManifest';
import { type ResolvedImagesMap } from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { GalleryFigure } from './GalleryFigure';

const FILTER_IDS: GalleryFilterId[] = [
  'all',
  'ballroom',
  'stage',
  'tables',
  'decorations',
  'pavilions',
];

interface GallerySectionProps {
  images: ResolvedImagesMap;
  failedKeys: ImageAssetKey[];
  onAssetError: (key: ImageAssetKey) => void;
  onOpenLightbox: (
    plateId: string,
    triggerEl: HTMLElement | null,
    scopePlates?: GalleryPlate[],
  ) => void;
}

function getLayoutMeta(
  plate: GalleryPlate,
  index: number,
  filter: GalleryFilterId,
  total: number,
  isExpanded: boolean,
): { spanClass: string; sizes: string } {
  if (filter === 'all') {
    if (index === 0) {
      return {
        spanClass: 'sm:col-span-1 lg:col-span-7',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 54vw',
      };
    }
    if (index === 1) {
      return {
        spanClass: 'sm:col-span-1 lg:col-span-5',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 39vw',
      };
    }
    if (index === 2 || index === 3) {
      return {
        spanClass: 'sm:col-span-1 lg:col-span-4',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw',
      };
    }
    if (index === 4) {
      return {
        spanClass: isExpanded
          ? 'sm:col-span-1 lg:col-span-4'
          : 'sm:col-span-2 lg:col-span-4',
        sizes: isExpanded
          ? '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw'
          : '(max-width: 639px) 92vw, (max-width: 1023px) 92vw, 30vw',
      };
    }
    // Expanded extra row (plates 06, 07, 08 preserving natural 3:4 portrait on exterior)
    if (isExpanded) {
      if (plate.id === 'plate-exterior') {
        return {
          spanClass: 'sm:col-span-1 lg:col-span-4 max-w-[380px] sm:max-w-none',
          sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw',
        };
      }
      return {
        spanClass: 'sm:col-span-1 lg:col-span-4',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw',
      };
    }
  }

  if (total === 2) {
    if (plate.id === 'plate-exterior') {
      return {
        spanClass: 'sm:col-span-1 lg:col-span-5 max-w-[400px] sm:max-w-none',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 36vw',
      };
    }
    return {
      spanClass: index === 0 ? 'sm:col-span-1 lg:col-span-7' : 'sm:col-span-1 lg:col-span-5',
      sizes:
        index === 0
          ? '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 54vw'
          : '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 38vw',
    };
  }

  if (total === 3) {
    return {
      spanClass: index === 0 ? 'sm:col-span-2 lg:col-span-4' : 'sm:col-span-1 lg:col-span-4',
      sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 30vw',
    };
  }

  if (total === 4) {
    if (index === 0 || index === 3) {
      return {
        spanClass: 'sm:col-span-1 lg:col-span-7',
        sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 54vw',
      };
    }
    return {
      spanClass: 'sm:col-span-1 lg:col-span-5',
      sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 39vw',
    };
  }

  return {
    spanClass: 'sm:col-span-1 lg:col-span-6',
    sizes: '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 46vw',
  };
}

export function GallerySection({
  images,
  failedKeys,
  onAssetError,
  onOpenLightbox,
}: GallerySectionProps) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<GalleryFilterId>('all');
  const [isExpanded, setIsExpanded] = useState(false);

  const matchingPlates =
    filter === 'all'
      ? GALLERY_PLATES
      : GALLERY_PLATES.filter((plate) => plate.categories.includes(filter));

  const visiblePlates =
    filter === 'all' && !isExpanded
      ? matchingPlates.filter((plate) => plate.featuredInInitial)
      : matchingPlates;

  const canToggleExpand = filter === 'all' && GALLERY_PLATES.length > 5;

  const handleSelectFilter = (nextFilter: GalleryFilterId) => {
    setFilter(nextFilter);
    if (nextFilter !== 'all') {
      setIsExpanded(false);
    }
  };

  return (
    <section
      id="gallery"
      aria-labelledby="gallery-heading"
      className="surface-chocolate scroll-mt-[76px] border-y border-[#C9A66B]/18 text-[#F8F5EF]"
    >
      <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 md:px-[6vw] md:py-18 lg:py-22">
        <header className="flex flex-col gap-5 pb-7 md:pb-9">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[560px]">
              <div aria-hidden="true" className="champagne-rule mb-4 h-px w-10 bg-[#C9A66B]" />
              <h2
                id="gallery-heading"
                className="font-serif-hy text-[clamp(28px,3.2vw,42px)] font-normal leading-[1.18] text-[#F8F5EF] [text-wrap:balance]"
              >
                {t.gallerySection.heading}
              </h2>
              <p className="mt-2.5 max-w-[52ch] text-[14.5px] leading-[1.7] text-[#F8F5EF]/76 sm:text-[15px]">
                {t.gallerySection.subtitle}
              </p>
            </div>

            <p className="shrink-0 font-display text-[14px] tracking-[0.08em] tabular-nums text-[#E4CFA7]">
              {t.gallerySection.photoCountLabel(
                visiblePlates.length,
                GALLERY_PLATES.length,
              )}
            </p>
          </div>

          {/* Horizontal scrollable editorial filter rail on mobile, clean wrapped hairline bar on desktop */}
          <div
            role="group"
            aria-label={t.gallerySection.filterAriaLabel}
            className="-mx-5 flex items-center gap-5 overflow-x-auto border-b border-[#C9A66B]/20 px-5 pb-2.5 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            {FILTER_IDS.map((id) => {
              const isActive = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectFilter(id)}
                  aria-pressed={isActive}
                  className={`relative min-h-[40px] shrink-0 whitespace-nowrap pb-1 text-[13.5px] transition-colors duration-250 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B] ${
                    isActive
                      ? 'font-medium text-[#E4CFA7]'
                      : 'text-[#F8F5EF]/62 hover:text-[#F8F5EF]'
                  }`}
                >
                  <span>{t.gallerySection.filters[id]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[11px] h-[1.5px] bg-[#C9A66B]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </header>

        {/* Compact asymmetric editorial grid */}
        <div className="grid grid-cols-1 items-start gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-10">
          {visiblePlates.map((plate, index) => {
            const { spanClass, sizes } = getLayoutMeta(
              plate,
              index,
              filter,
              visiblePlates.length,
              isExpanded,
            );
            return (
              <div key={plate.id} className={spanClass}>
                <GalleryFigure
                  plate={plate}
                  src={images[plate.assetKey]}
                  failed={failedKeys.includes(plate.assetKey)}
                  onError={() => onAssetError(plate.assetKey)}
                  onOpen={(plateId, triggerEl) =>
                    onOpenLightbox(plateId, triggerEl, visiblePlates)
                  }
                  sizes={sizes}
                  isVisible={true}
                  delayMs={0}
                />
              </div>
            );
          })}
        </div>

        {/* Elegant expand/collapse action for all 8 authentic venue photographs */}
        {canToggleExpand && (
          <div className="mt-10 flex justify-center border-t border-[#C9A66B]/18 pt-8 md:mt-12">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-expanded={isExpanded}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] border border-[#C9A66B]/42 bg-transparent px-7 text-[14px] font-medium text-[#F8F5EF] transition-colors duration-250 hover:border-[#C9A66B] hover:bg-[#C9A66B] hover:text-[#211711] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B]"
            >
              <span>
                {isExpanded
                  ? t.gallerySection.showLessAction
                  : t.gallerySection.viewAllAction}
              </span>
              {!isExpanded && (
                <span className="font-display text-[14px] tabular-nums opacity-80">
                  ({GALLERY_PLATES.length})
                </span>
              )}
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
