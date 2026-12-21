import { Box, CalendarDays, Phone } from 'lucide-react';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { useLanguage } from '../i18n/LanguageContext';

interface MobileActionBarProps {
  /** Automatically hides the bar while overlays, drawers, dialogs, or form keyboards are active. */
  hidden: boolean;
}

export function MobileActionBar({ hidden }: MobileActionBarProps) {
  const { t } = useLanguage();

  const scrollToSection = (
    event: React.MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (hidden) return null;

  return (
    <nav
      aria-label={t.mobileBar.ariaLabel}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#C9A66B]/26 bg-[rgba(33,23,17,0.97)] text-[#F8F5EF] shadow-[0_-6px_24px_rgba(25,23,21,0.28)] lg:hidden"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <div className="mx-auto grid max-w-[540px] grid-cols-3 divide-x divide-[#C9A66B]/18">
        <a
          href={VENUE_CONFIG.primaryPhone.href}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 py-2 text-center text-[#F8F5EF]/92 transition-colors active:bg-[#C9A66B]/14 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C9A66B]"
        >
          <Phone
            className="h-4 w-4 shrink-0 text-[#C9A66B]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="max-w-full truncate text-[11.5px] font-medium leading-none tracking-[0.01em]">
            {t.mobileBar.call}
          </span>
        </a>

        <a
          href="#model-3d"
          onClick={(e) => scrollToSection(e, 'model-3d')}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 px-2 py-2 text-center text-[#F8F5EF]/92 transition-colors active:bg-[#C9A66B]/14 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C9A66B]"
        >
          <Box
            className="h-4 w-4 shrink-0 text-[#C9A66B]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="max-w-full truncate text-[11.5px] font-medium leading-none tracking-[0.01em]">
            {t.mobileBar.tour3d}
          </span>
        </a>

        <a
          href="#inquiry"
          onClick={(e) => scrollToSection(e, 'inquiry')}
          className="flex min-h-[56px] flex-col items-center justify-center gap-1 bg-[#C9A66B] px-2 py-2 text-center text-[#211711] transition-colors active:bg-[#E4CFA7] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#E4CFA7]"
        >
          <CalendarDays
            className="h-4 w-4 shrink-0 text-[#211711]"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <span className="max-w-full truncate text-[11.5px] font-medium leading-none tracking-[0.01em]">
            {t.mobileBar.arrangeVisit}
          </span>
        </a>
      </div>
    </nav>
  );
}
