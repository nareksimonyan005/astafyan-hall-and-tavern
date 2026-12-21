import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Upload, X } from 'lucide-react';
import {
  IMAGE_MANIFEST_LIST,
  type ImageAssetKey,
} from '../config/ImageManifest';
import {
  type LocalOverridesMap,
  type ResolvedImagesMap,
} from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface ImageSetupDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  images: ResolvedImagesMap;
  localOverrides: LocalOverridesMap;
  onImportFiles: (files: FileList | File[]) => Promise<{
    imported: ImageAssetKey[];
    unmatched: string[];
  }>;
  onResetToBundled: () => Promise<void>;
}

export function ImageSetupDrawer({
  isOpen,
  onClose,
  images,
  localOverrides,
  onImportFiles,
  onResetToBundled,
}: ImageSetupDrawerProps) {
  const { t } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 25);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]):not(.hidden), [tabindex]:not([tabindex="-1"])',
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
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const hasAnyOverride = Object.keys(localOverrides).length > 0;

  const processFiles = async (files: FileList | File[]) => {
    const { imported, unmatched } = await onImportFiles(files);
    if (imported.length === 0 && unmatched.length > 0) {
      setFeedback(t.setupDrawer.feedbackUnmatched(unmatched.join(', ')));
      return;
    }

    if (unmatched.length > 0) {
      setFeedback(
        t.setupDrawer.feedbackPartial(imported.length, unmatched.join(', ')),
      );
      return;
    }

    setFeedback(t.setupDrawer.feedbackSaved(imported.length));

    const totalOverrides = new Set([
      ...Object.keys(localOverrides),
      ...imported,
    ]).size;
    if (totalOverrides === IMAGE_MANIFEST_LIST.length) {
      window.setTimeout(() => onClose(), 700);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-drawer-title"
      className="dialog-backdrop fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B0D]/72 px-5 backdrop-blur-[2px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="dialog-panel on-light relative max-h-[90svh] w-full max-w-[540px] overflow-y-auto rounded-[3px] border border-[#75552F]/25 bg-[#FAF6EF] p-6 text-[#211A16] sm:p-8"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label={t.setupDrawer.closeLabel}
          className="absolute right-3.5 top-3.5 inline-flex h-[44px] w-[44px] items-center justify-center rounded-[3px] text-[#2D1B0D]/70 hover:bg-[#2D1B0D]/8 hover:text-[#2D1B0D]"
        >
          <X className="h-5 w-5" strokeWidth={1.4} />
        </button>

        <div className="pr-10">
          <div aria-hidden="true" className="mb-4 h-px w-10 bg-[#75552F]" />
          <h2
            id="setup-drawer-title"
            className="font-serif-hy text-[24px] font-normal text-[#2D1B0D]"
          >
            {t.setupDrawer.heading}
          </h2>
          <p className="mt-2 text-[13.5px] leading-relaxed text-[#211A16]/75">
            {t.setupDrawer.description(IMAGE_MANIFEST_LIST.length)}
          </p>
        </div>

        <ul className="mt-6 divide-y divide-[#2D1B0D]/12 border-y border-[#2D1B0D]/12">
          {IMAGE_MANIFEST_LIST.map((entry) => {
            const isLocal = Boolean(localOverrides[entry.key]);
            return (
              <li key={entry.key} className="flex items-center gap-4 py-3.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-[2px] border border-[#2D1B0D]/15 bg-[#2D1B0D]">
                  <ResponsiveVenueImage
                    assetKey={entry.key}
                    src={images[entry.key]}
                    alt={t.media[entry.key].alt}
                    sizes="48px"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-[17px] font-medium text-[#2D1B0D]">
                    {entry.originalFilename}
                  </p>
                  <p className="truncate text-[12.5px] text-[#211A16]/65">
                    {t.media[entry.key].roleLabel}
                  </p>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[12.5px] text-[#75552F]">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>
                    {isLocal
                      ? t.setupDrawer.statusLocal
                      : t.setupDrawer.statusBundled}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files.length > 0) {
              void processFiles(e.dataTransfer.files);
            }
          }}
          className={`mt-6 flex flex-col items-center justify-center rounded-[3px] border border-dashed px-5 py-7 text-center transition-colors ${
            isDragging
              ? 'border-[#75552F] bg-[#E3C28E]/18'
              : 'border-[#75552F]/40 bg-[#FFFFFF]/60'
          }`}
        >
          <Upload
            className="mb-3 h-5 w-5 text-[#75552F]"
            strokeWidth={1.4}
            aria-hidden="true"
          />
          <p className="text-[13.5px] text-[#211A16]/85">
            {t.setupDrawer.dropHint}
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".jpg,.jpeg,.webp,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                void processFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-[3px] bg-[#2D1B0D] px-6 text-[13.5px] text-[#FAF6EF] transition-colors hover:bg-[#75552F]"
          >
            {t.setupDrawer.chooseFiles}
          </button>
        </div>

        {feedback && (
          <p className="mt-4 text-[13px] text-[#75552F]" role="status">
            {feedback}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {hasAnyOverride ? (
            <button
              type="button"
              onClick={async () => {
                await onResetToBundled();
                setFeedback(t.setupDrawer.feedbackReset);
              }}
              className="inline-flex min-h-[44px] items-center gap-2 text-[13px] text-[#75552F] hover:text-[#2D1B0D]"
            >
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>{t.setupDrawer.resetOriginals}</span>
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-[3px] border border-[#2D1B0D]/25 px-6 text-[13.5px] text-[#2D1B0D] hover:bg-[#2D1B0D]/6"
          >
            {t.setupDrawer.close}
          </button>
        </div>
      </div>
    </div>
  );
}
