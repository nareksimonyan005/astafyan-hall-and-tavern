import { Maximize2 } from 'lucide-react';
import {
  IMAGE_MANIFEST,
  type ImageAssetKey,
} from '../config/ImageManifest';
import { type ResolvedImagesMap } from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface SpacesSectionProps {
  images: ResolvedImagesMap;
  failedKeys: ImageAssetKey[];
  onAssetError: (key: ImageAssetKey) => void;
  onOpenLightbox: (plateId: string, triggerEl: HTMLElement | null) => void;
  onInquireSpace: (space: 'hall' | 'pavilion') => void;
}

export function SpacesSection({
  images,
  failedKeys,
  onAssetError,
  onOpenLightbox,
  onInquireSpace,
}: SpacesSectionProps) {
  const { t } = useLanguage();

  const scrollToGallery = () => {
    const el = document.getElementById('gallery');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      aria-label={`${t.hallsSection.heading} — ${t.pavilionsSection.heading}`}
      className="on-light text-[#29221D]"
    >
      {/* Event Halls — Pearl Ivory with subtle marble texture */}
      <article
        id="halls"
        className="surface-pearl-marble scroll-mt-[76px]"
      >
        <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-8 md:px-[7vw] md:py-22 lg:py-26">
          <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-16 xl:gap-20">
            <div className="lg:col-span-7">
              <button
                type="button"
                onClick={(e) => onOpenLightbox('plate-tables', e.currentTarget)}
                aria-label={`${t.media.tables.caption} — ${t.lightbox.openPhotoHint}`}
                className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-[2px] bg-[#E8DED0] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5E32]"
              >
                {!failedKeys.includes('tables') ? (
                  <ResponsiveVenueImage
                    assetKey="tables"
                    src={images.tables}
                    alt={t.media.tables.alt}
                    sizes="(max-width: 1023px) 92vw, 54vw"
                    loading="lazy"
                    decoding="async"
                    onError={() => onAssetError('tables')}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:group-hover:scale-[1.024]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#211711]/8 text-[#7C5E32]">
                    <span className="font-display text-base">
                      {IMAGE_MANIFEST.tables.originalFilename}
                    </span>
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex h-[40px] w-[40px] items-center justify-center rounded-[2px] bg-[#211711]/80 text-[#F8F5EF] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.4} />
                </span>
              </button>
            </div>

            <div className="lg:col-span-5">
              <div aria-hidden="true" className="mb-6 h-px w-12 bg-[#C9A66B]" />
              <h2 className="font-serif-hy text-[clamp(28px,3.2vw,44px)] font-normal leading-[1.2] text-[#211711] [text-wrap:balance]">
                {t.hallsSection.heading}
              </h2>

              <p className="mt-5 flex items-baseline gap-3">
                <span className="font-display text-[clamp(36px,4vw,56px)] font-normal leading-none tracking-[-0.01em] tabular-nums text-[#211711]">
                  {t.hallsSection.capacityValue}
                </span>
                <span className="text-[14.5px] font-medium text-[#7C5E32]">
                  {t.hallsSection.capacityUnit}
                </span>
              </p>

              <p className="mt-5 max-w-[42ch] text-[15.5px] leading-[1.82] text-[#29221D]/82">
                {t.hallsSection.editorialNote}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <button
                  type="button"
                  onClick={() => onInquireSpace('hall')}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[2px] bg-[#211711] px-6 text-[13.5px] font-medium tracking-[0.01em] text-[#F8F5EF] transition-colors duration-300 hover:bg-[#C9A66B] hover:text-[#211711] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5E32]"
                >
                  {t.hallsSection.inquireAction}
                </button>

                <a
                  href="#gallery"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToGallery();
                  }}
                  className="editorial-underline min-h-[40px] py-1.5 text-[14px] font-medium text-[#7C5E32] transition-colors duration-300 hover:text-[#211711]"
                >
                  {t.hallsSection.viewPhotosAction}
                </a>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Outdoor & Indoor Pavilions — Soft Beige */}
      <article
        id="pavilions"
        className="surface-soft-beige scroll-mt-[76px] border-t border-[#29221D]/8"
      >
        <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-8 md:px-[7vw] md:py-22 lg:py-26">
          <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-12 lg:gap-16 xl:gap-20">
            <div className="order-2 lg:order-1 lg:col-span-5">
              <div aria-hidden="true" className="mb-6 h-px w-12 bg-[#C9A66B]" />
              <h2 className="font-serif-hy text-[clamp(28px,3.2vw,44px)] font-normal leading-[1.2] text-[#211711] [text-wrap:balance]">
                {t.pavilionsSection.heading}
              </h2>

              <p className="mt-5 flex items-baseline gap-3">
                <span className="font-display text-[clamp(36px,4vw,56px)] font-normal leading-none tracking-[-0.01em] tabular-nums text-[#211711]">
                  {t.pavilionsSection.capacityValue}
                </span>
                <span className="text-[14.5px] font-medium text-[#7C5E32]">
                  {t.pavilionsSection.capacityUnit}
                </span>
              </p>

              <p className="mt-5 max-w-[42ch] text-[15.5px] leading-[1.82] text-[#29221D]/82">
                {t.pavilionsSection.editorialNote}
              </p>

              <div className="mt-7">
                <button
                  type="button"
                  onClick={() => onInquireSpace('pavilion')}
                  className="inline-flex min-h-[46px] items-center justify-center rounded-[2px] bg-[#211711] px-6 text-[13.5px] font-medium tracking-[0.01em] text-[#F8F5EF] transition-colors duration-300 hover:bg-[#C9A66B] hover:text-[#211711] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5E32]"
                >
                  {t.pavilionsSection.action}
                </button>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7">
              <button
                type="button"
                onClick={(e) => onOpenLightbox('plate-terrace', e.currentTarget)}
                aria-label={`${t.media.terrace.caption} — ${t.lightbox.openPhotoHint}`}
                className="group relative block aspect-[3/2] w-full cursor-pointer overflow-hidden rounded-[2px] bg-[#DDD2C2] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5E32]"
              >
                {!failedKeys.includes('terrace') ? (
                  <ResponsiveVenueImage
                    assetKey="terrace"
                    src={images.terrace}
                    alt={t.media.terrace.alt}
                    sizes="(max-width: 1023px) 92vw, 54vw"
                    loading="lazy"
                    decoding="async"
                    onError={() => onAssetError('terrace')}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:group-hover:scale-[1.024]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#211711]/8 text-[#7C5E32]">
                    <span className="font-display text-base">
                      {IMAGE_MANIFEST.terrace.originalFilename}
                    </span>
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex h-[40px] w-[40px] items-center justify-center rounded-[2px] bg-[#211711]/80 text-[#F8F5EF] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.4} />
                </span>
              </button>
            </div>
          </div>
        </div>
      </article>
    </section>
  );
}
