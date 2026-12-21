import { Maximize2 } from 'lucide-react';
import {
  IMAGE_MANIFEST,
  type GalleryPlate,
} from '../config/ImageManifest';
import { useLanguage } from '../i18n/LanguageContext';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface GalleryFigureProps {
  plate: GalleryPlate;
  src: string;
  failed: boolean;
  onError: () => void;
  onOpen: (plateId: string, triggerEl: HTMLElement | null) => void;
  isVisible: boolean;
  delayMs?: number;
  sizes?: string;
  className?: string;
}

export function GalleryFigure({
  plate,
  src,
  failed,
  onError,
  onOpen,
  isVisible,
  delayMs = 0,
  sizes = '(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 40vw',
  className = '',
}: GalleryFigureProps) {
  const { t } = useLanguage();
  const entry = IMAGE_MANIFEST[plate.assetKey];
  const localized = t.media[plate.assetKey];

  return (
    <figure
      className={`reveal-item ${isVisible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: isVisible ? `${delayMs}ms` : '0ms' }}
    >
      <button
        type="button"
        onClick={(event) => onOpen(plate.id, event.currentTarget)}
        aria-label={`${localized.caption} — ${t.lightbox.openPhotoHint}`}
        className={`group relative block w-full cursor-pointer overflow-hidden rounded-[2px] bg-[#211711] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B] ${plate.aspectClass}`}
      >
        {!failed ? (
          <ResponsiveVenueImage
            assetKey={plate.assetKey}
            src={src}
            alt={localized.alt}
            sizes={sizes}
            loading="lazy"
            decoding="async"
            onError={onError}
            className={`h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:group-hover:scale-[1.024] ${
              plate.objectPositionClass ?? 'object-center'
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#211711] text-[#E4CFA7]">
            <span className="font-display text-base">
              {entry.originalFilename}
            </span>
          </div>
        )}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 right-3 inline-flex h-[40px] w-[40px] items-center justify-center rounded-[2px] bg-[#211711]/82 text-[#F8F5EF] opacity-0 transition-opacity duration-250 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          <Maximize2 className="h-4 w-4" strokeWidth={1.4} />
        </span>
      </button>

      <figcaption className="mt-2.5 flex items-baseline gap-2 text-[13px] leading-snug text-[#F8F5EF]/80 sm:mt-3 sm:text-[13.5px]">
        <span className="font-display text-[13.5px] tracking-[0.06em] tabular-nums text-[#E4CFA7]">
          {plate.indexLabel}
        </span>
        <span aria-hidden="true" className="text-[#C9A66B]/55">
          ·
        </span>
        <span className="min-w-0">{localized.caption}</span>
      </figcaption>
    </figure>
  );
}
