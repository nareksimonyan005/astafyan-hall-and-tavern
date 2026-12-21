import { useEffect, useRef } from 'react';
import { Phone, X } from 'lucide-react';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { useLanguage } from '../i18n/LanguageContext';

interface ContactDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactDialog({ isOpen, onClose }: ContactDialogProps) {
  const { t } = useLanguage();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (document.activeElement === first) {
            event.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="dialog-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#191715]/74 pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-dialog-title"
        className="dialog-panel on-light relative w-full max-w-[440px] rounded-[3px] border border-[#C9A66B]/38 bg-[#F8F5EF] px-7 pb-9 pt-8 text-[#29221D] sm:px-9 sm:pb-10 sm:pt-9"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t.dialog.closeLabel}
          className="absolute right-3.5 top-3.5 inline-flex h-[44px] w-[44px] items-center justify-center rounded-[3px] text-[#211711]/70 transition-colors duration-200 hover:bg-[#211711]/8 hover:text-[#211711]"
        >
          <X className="h-5 w-5" strokeWidth={1.4} aria-hidden="true" />
        </button>

        <div className="pr-10">
          <div aria-hidden="true" className="mb-5 h-px w-10 bg-[#C9A66B]" />
          <h2
            id="contact-dialog-title"
            className="font-serif-hy text-[26px] font-normal leading-[1.28] text-[#211711]"
          >
            {t.dialog.heading}
          </h2>
        </div>

        <div className="mt-7 divide-y divide-[#29221D]/12 border-y border-[#29221D]/12">
          {VENUE_CONFIG.phones.map((phone) => (
            <a
              key={phone.raw}
              href={phone.href}
              className="group flex min-h-[60px] items-center justify-between gap-4 py-3 text-[#211711] transition-colors duration-200 hover:text-[#7C5E32]"
            >
              <span className="font-display text-[25px] font-medium leading-none tracking-[0.03em] tabular-nums">
                {phone.display}
              </span>
              <Phone
                className="h-4 w-4 shrink-0 text-[#7C5E32]/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#7C5E32]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
            </a>
          ))}
        </div>

        <p className="mt-6 text-[13.5px] leading-relaxed text-[#29221D]/72">
          {t.address}
        </p>
      </div>
    </div>
  );
}
