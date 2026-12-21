import { ArrowUpRight } from 'lucide-react';
import { IMAGE_MANIFEST } from '../config/ImageManifest';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { useLanguage } from '../i18n/LanguageContext';

interface ContactSectionProps {
  emblemSrc: string;
  emblemFailed: boolean;
  onEmblemError: () => void;
}

export function ContactSection({
  emblemSrc,
  emblemFailed,
  onEmblemError,
}: ContactSectionProps) {
  const { t } = useLanguage();

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="surface-espresso scroll-mt-[76px] border-t border-[#C9A66B]/24 pb-[calc(64px+env(safe-area-inset-bottom))] text-[#F8F5EF] lg:pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-14 sm:px-8 md:px-[7vw] md:py-18">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:items-start md:gap-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <span className="flex h-[48px] w-[48px] shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-[#C9A66B]/42 bg-[#211711]">
                {!emblemFailed ? (
                  <img
                    src={emblemSrc}
                    alt={t.media.emblem.alt}
                    width={IMAGE_MANIFEST.emblem.width}
                    height={IMAGE_MANIFEST.emblem.height}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={onEmblemError}
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <span className="font-display text-lg text-[#E4CFA7]">A</span>
                )}
              </span>

              <div>
                <h2
                  id="contact-heading"
                  lang="en"
                  className="font-display text-[26px] font-medium leading-tight tracking-[0.02em] text-[#F8F5EF]"
                >
                  {VENUE_CONFIG.brandName}
                </h2>
              </div>
            </div>

            <address className="mt-6 not-italic text-[15px] leading-[1.7] text-[#F8F5EF]/76">
              {t.address}
            </address>
          </div>

          <div className="md:col-span-4">
            <p className="text-[13px] text-[#C9A66B]">{t.contact.phoneLabel}</p>
            <div className="mt-4 flex flex-col items-start gap-1">
              {VENUE_CONFIG.phones.map((phone) => (
                <a
                  key={phone.raw}
                  href={phone.href}
                  className="editorial-link min-h-[44px] py-1 font-display text-[23px] font-normal leading-none tracking-[0.03em] tabular-nums text-[#F8F5EF] transition-colors duration-250 hover:text-[#E4CFA7]"
                >
                  {phone.display}
                </a>
              ))}
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="text-[13px] text-[#C9A66B]">{t.contact.socialLabel}</p>
            <div className="mt-4 flex flex-col items-start gap-1">
              {VENUE_CONFIG.socials.map((social) => (
                <a
                  key={social.id}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link min-h-[44px] gap-1.5 py-1 text-[15px] text-[#F8F5EF]/88 transition-colors duration-250 hover:text-[#E4CFA7]"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 opacity-65"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-[#C9A66B]/20 pt-7 text-[13px] text-[#F8F5EF]/62 sm:flex-row sm:items-center">
          <p>{t.demoLabel}</p>
          <p lang="en" className="font-display text-[14px] tracking-[0.04em]">
            {VENUE_CONFIG.brandName}
          </p>
        </div>
      </div>
    </footer>
  );
}
