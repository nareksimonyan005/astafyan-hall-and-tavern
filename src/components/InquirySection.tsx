import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { IMAGE_MANIFEST } from '../config/ImageManifest';
import { VENUE_CONFIG } from '../config/VenueConfig';
import { useLanguage } from '../i18n/LanguageContext';
import {
  type EventTypeId,
  type SpaceOptionId,
  type TranslationDictionary,
} from '../i18n/translations';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

interface FormErrorKeys {
  eventType?: 'eventTypeRequired';
  date?: 'dateRequired' | 'datePast';
  guests?: 'guestsRequired' | 'guestsRange';
  space?: 'spaceRequired';
  message?: 'messageTooLong';
}

interface InquirySectionProps {
  exteriorSrc: string;
  exteriorFailed: boolean;
  onExteriorError: () => void;
  onOpenLightbox: (plateId: string, triggerEl: HTMLElement | null) => void;
  selectedSpaceRequest?: { space: SpaceOptionId; token: number } | null;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatDateDisplay(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}.${m}.${y}`;
}

function buildInquiryMessage(
  t: TranslationDictionary,
  params: {
    eventTypeId: EventTypeId;
    date: string;
    dateFlexible: boolean;
    requestAvailability: boolean;
    guests: string;
    spaceId: SpaceOptionId;
    note: string;
  },
): string {
  const eventLabel =
    t.inquiry.eventTypes.find((e) => e.id === params.eventTypeId)?.label ?? '';
  const spaceLabel =
    t.inquiry.spaceOptions.find((s) => s.id === params.spaceId)?.label ?? '';

  let dateDisplay = '';
  if (params.date.trim() && params.dateFlexible) {
    dateDisplay = `${formatDateDisplay(params.date)} ${t.inquiry.messageTemplate.dateFlexibleSuffix}`;
  } else if (params.date.trim()) {
    dateDisplay = formatDateDisplay(params.date);
  } else {
    dateDisplay = t.inquiry.messageTemplate.dateFlexibleOnly;
  }

  const lines = [
    params.requestAvailability
      ? t.inquiry.messageTemplate.greetingAvailability
      : t.inquiry.messageTemplate.greeting,
    '',
    `${t.inquiry.messageTemplate.eventType} ${eventLabel}`,
    `${t.inquiry.messageTemplate.date} ${dateDisplay}`,
    `${t.inquiry.messageTemplate.guests} ${params.guests}`,
    `${t.inquiry.messageTemplate.space} ${spaceLabel}`,
  ];

  if (params.requestAvailability) {
    lines.push(t.inquiry.messageTemplate.availabilityLine);
  }

  const trimmedNote = params.note.trim();
  if (trimmedNote) {
    lines.push(`${t.inquiry.messageTemplate.note} ${trimmedNote}`);
  }

  lines.push('', t.inquiry.messageTemplate.closing);

  return lines.join('\n');
}

export function InquirySection({
  exteriorSrc,
  exteriorFailed,
  onExteriorError,
  onOpenLightbox,
  selectedSpaceRequest,
}: InquirySectionProps) {
  const { t, language } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const todayIso = useMemo(() => getTodayIso(), []);

  // Store language-independent IDs so switching HY / EN / RU preserves form state
  const [eventTypeId, setEventTypeId] = useState<EventTypeId | ''>('');
  const [date, setDate] = useState<string>('');
  const [dateFlexible, setDateFlexible] = useState<boolean>(false);
  const [requestAvailability, setRequestAvailability] = useState<boolean>(true);
  const [guests, setGuests] = useState<string>('');
  const [spaceId, setSpaceId] = useState<SpaceOptionId>('hall');
  const [message, setMessage] = useState<string>('');
  const [errorKeys, setErrorKeys] = useState<FormErrorKeys>({});

  const [previewText, setPreviewText] = useState<string | null>(null);
  const [previewManuallyEdited, setPreviewManuallyEdited] = useState(false);
  const [confirmExternalApp, setConfirmExternalApp] = useState(false);
  const [confirmError, setConfirmError] = useState(false);
  const [copied, setCopied] = useState(false);

  // Apply preselected venue whenever user navigates from Event Halls or Pavilions
  useEffect(() => {
    if (!selectedSpaceRequest) return;
    setSpaceId(selectedSpaceRequest.space);
    setErrorKeys((prev) => ({
      ...prev,
      guests: undefined,
      space: undefined,
    }));
  }, [selectedSpaceRequest]);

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
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Keep unedited message preview translated automatically when language changes
  useEffect(() => {
    if (previewText === null || previewManuallyEdited || !eventTypeId) return;
    setPreviewText(
      buildInquiryMessage(t, {
        eventTypeId,
        date,
        dateFlexible,
        requestAvailability,
        guests: guests.trim(),
        spaceId,
        note: message,
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const selectedSpace = useMemo(
    () =>
      t.inquiry.spaceOptions.find((opt) => opt.id === spaceId) ??
      t.inquiry.spaceOptions[0],
    [t, spaceId],
  );

  const validateForm = (): FormErrorKeys => {
    const next: FormErrorKeys = {};

    if (!eventTypeId) {
      next.eventType = 'eventTypeRequired';
    }

    if (!date.trim()) {
      if (!dateFlexible) {
        next.date = 'dateRequired';
      }
    } else if (date < todayIso) {
      next.date = 'datePast';
    }

    const trimmedGuests = guests.trim();
    const guestCount = Number(trimmedGuests);
    if (
      !trimmedGuests ||
      Number.isNaN(guestCount) ||
      !Number.isInteger(guestCount)
    ) {
      next.guests = 'guestsRequired';
    } else if (
      guestCount < selectedSpace.min ||
      guestCount > selectedSpace.max
    ) {
      next.guests = 'guestsRange';
    }

    if (!selectedSpace) {
      next.space = 'spaceRequired';
    }

    if (message.length > 600) {
      next.message = 'messageTooLong';
    }

    return next;
  };

  const getErrorText = (key: keyof FormErrorKeys): string | undefined => {
    const code = errorKeys[key];
    if (!code) return undefined;
    if (code === 'guestsRange') {
      return t.inquiry.validation.guestsRange(
        selectedSpace.min,
        selectedSpace.max,
      );
    }
    return t.inquiry.validation[code];
  };

  const handlePrepareMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrorKeys(nextErrors);

    if (Object.keys(nextErrors).length > 0 || !eventTypeId) {
      const firstInvalidId = nextErrors.eventType
        ? 'inquiry-event-type'
        : nextErrors.date
          ? 'inquiry-date'
          : nextErrors.guests
            ? 'inquiry-guests'
            : nextErrors.message
              ? 'inquiry-message'
              : null;
      if (firstInvalidId) {
        window.setTimeout(() => {
          document.getElementById(firstInvalidId)?.focus();
        }, 0);
      }
      return;
    }

    setPreviewText(
      buildInquiryMessage(t, {
        eventTypeId,
        date,
        dateFlexible,
        requestAvailability,
        guests: guests.trim(),
        spaceId,
        note: message,
      }),
    );
    setPreviewManuallyEdited(false);
    setConfirmExternalApp(false);
    setConfirmError(false);
    setCopied(false);

    window.setTimeout(() => {
      previewRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 60);
  };

  const handleRegenerate = () => {
    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0 || !eventTypeId) {
      setErrorKeys(nextErrors);
      return;
    }
    setErrorKeys({});
    setPreviewText(
      buildInquiryMessage(t, {
        eventTypeId,
        date,
        dateFlexible,
        requestAvailability,
        guests: guests.trim(),
        spaceId,
        note: message,
      }),
    );
    setPreviewManuallyEdited(false);
    setConfirmExternalApp(false);
    setConfirmError(false);
    setCopied(false);
  };

  const handleCopyPreview = async () => {
    if (!previewText || !previewText.trim()) return;
    try {
      await navigator.clipboard.writeText(previewText.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore if clipboard API is restricted
    }
  };

  const trimmedPreview = (previewText ?? '').trim();
  const whatsAppUrl = trimmedPreview
    ? `https://wa.me/${VENUE_CONFIG.inquiry.whatsAppNumber}?text=${encodeURIComponent(
        trimmedPreview,
      )}`
    : null;

  const eventTypeError = getErrorText('eventType');
  const dateError = getErrorText('date');
  const guestsError = getErrorText('guests');
  const messageError = getErrorText('message');

  return (
    <section
      id="inquiry"
      ref={sectionRef}
      aria-labelledby="inquiry-heading"
      className="on-light surface-warm-marble scroll-mt-[76px] border-t border-[#29221D]/8 text-[#29221D]"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-8 md:px-[7vw] md:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-20">
          <div
            className={`reveal-item lg:col-span-7 ${
              isVisible ? 'is-visible' : ''
            }`}
          >
            <div aria-hidden="true" className="champagne-rule mb-6 h-px w-12 bg-[#C9A66B]" />
            <h2
              id="inquiry-heading"
              className="font-serif-hy text-[clamp(30px,3.6vw,46px)] font-normal leading-[1.2] text-[#211711] [text-wrap:balance]"
            >
              {t.inquiry.heading}
            </h2>
            <p className="mt-4 max-w-[52ch] text-[15.5px] leading-[1.8] text-[#29221D]/80">
              {t.inquiry.subtitle}
            </p>
            <p className="mt-3 max-w-[56ch] text-[13.5px] leading-[1.7] text-[#7C5E32]">
              {t.inquiry.disclaimer}
            </p>

            <form
              noValidate
              onSubmit={handlePrepareMessage}
              className="mt-9 space-y-6"
            >
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="inquiry-event-type"
                    className="mb-2 block text-[13.5px] font-medium text-[#211711]"
                  >
                    {t.inquiry.fields.eventType}
                  </label>
                  <select
                    id="inquiry-event-type"
                    value={eventTypeId}
                    onChange={(e) => {
                      setEventTypeId(e.target.value as EventTypeId | '');
                      if (errorKeys.eventType) {
                        setErrorKeys((prev) => ({
                          ...prev,
                          eventType: undefined,
                        }));
                      }
                    }}
                    aria-invalid={Boolean(eventTypeError)}
                    aria-describedby={
                      eventTypeError ? 'inquiry-event-type-error' : undefined
                    }
                    className={`min-h-[48px] w-full rounded-[3px] border bg-[#F8F5EF]/90 px-3.5 text-[16px] text-[#29221D] transition-colors focus:border-[#C9A66B] focus:outline-none focus:ring-1 focus:ring-[#C9A66B]/30 sm:text-[14.5px] ${
                      eventTypeError
                        ? 'border-[#9A3412]'
                        : 'border-[#29221D]/18 hover:border-[#C9A66B]/75'
                    }`}
                  >
                    <option value="">
                      {t.inquiry.fields.eventTypePlaceholder}
                    </option>
                    {t.inquiry.eventTypes.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                  {eventTypeError && (
                    <p
                      id="inquiry-event-type-error"
                      role="alert"
                      className="mt-1.5 text-[12.5px] text-[#9A3412]"
                    >
                      {eventTypeError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="inquiry-date"
                    className="mb-2 block text-[13.5px] font-medium text-[#211711]"
                  >
                    {t.inquiry.fields.date}
                  </label>
                  <input
                    id="inquiry-date"
                    type="date"
                    min={todayIso}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      if (errorKeys.date) {
                        setErrorKeys((prev) => ({ ...prev, date: undefined }));
                      }
                    }}
                    aria-invalid={Boolean(dateError)}
                    aria-describedby={
                      dateError ? 'inquiry-date-error' : undefined
                    }
                    className={`min-h-[48px] w-full min-w-0 appearance-none rounded-[3px] border bg-[#F8F5EF]/90 px-3.5 text-left text-[16px] tabular-nums text-[#29221D] transition-colors focus:border-[#C9A66B] focus:outline-none focus:ring-1 focus:ring-[#C9A66B]/30 sm:text-[14.5px] ${
                      dateError
                        ? 'border-[#9A3412]'
                        : 'border-[#29221D]/18 hover:border-[#C9A66B]/75'
                    }`}
                  />
                  {dateError && (
                    <p
                      id="inquiry-date-error"
                      role="alert"
                      className="mt-1.5 text-[12.5px] text-[#9A3412]"
                    >
                      {dateError}
                    </p>
                  )}
                </div>
              </div>

              {/* Flexible date & date availability options */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[3px] border border-[#29221D]/14 bg-[#F8F5EF]/82 px-3.5 py-3 transition-colors hover:border-[#C9A66B]/75">
                  <input
                    type="checkbox"
                    checked={dateFlexible}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setDateFlexible(next);
                      if (next && errorKeys.date === 'dateRequired') {
                        setErrorKeys((prev) => ({ ...prev, date: undefined }));
                      }
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#211711]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium leading-snug text-[#211711]">
                      {t.inquiry.fields.dateFlexible}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[#29221D]/65">
                      {t.inquiry.fields.dateFlexibleHint}
                    </span>
                  </span>
                </label>

                <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-[3px] border border-[#29221D]/14 bg-[#F8F5EF]/82 px-3.5 py-3 transition-colors hover:border-[#C9A66B]/75">
                  <input
                    type="checkbox"
                    checked={requestAvailability}
                    onChange={(e) => setRequestAvailability(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#211711]"
                  />
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium leading-snug text-[#211711]">
                      {t.inquiry.fields.requestAvailability}
                    </span>
                    <span className="mt-0.5 block text-[12px] leading-snug text-[#29221D]/65">
                      {t.inquiry.fields.requestAvailabilityHint}
                    </span>
                  </span>
                </label>
              </div>

              <div>
                <p
                  id="inquiry-space-label"
                  className="mb-2.5 text-[13.5px] font-medium text-[#211711]"
                >
                  {t.inquiry.fields.space}
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby="inquiry-space-label"
                  className="grid grid-cols-1 gap-2.5 sm:grid-cols-3"
                >
                  {t.inquiry.spaceOptions.map((option) => {
                    const isSelected = option.id === spaceId;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => {
                          setSpaceId(option.id);
                          if (errorKeys.guests || errorKeys.space) {
                            setErrorKeys((prev) => ({
                              ...prev,
                              guests: undefined,
                              space: undefined,
                            }));
                          }
                        }}
                        className={`flex min-h-[58px] flex-col items-start justify-center rounded-[3px] border px-4 py-2.5 text-left transition-colors duration-250 ${
                          isSelected
                            ? 'border-[#211711] bg-[#211711] text-[#F8F5EF]'
                            : 'border-[#29221D]/18 bg-[#F8F5EF]/90 text-[#29221D] hover:border-[#C9A66B]'
                        }`}
                      >
                        <span className="text-[13.5px] font-medium leading-snug">
                          {option.label}
                        </span>
                        <span
                          className={`mt-0.5 text-[12px] tabular-nums ${
                            isSelected ? 'text-[#E4CFA7]' : 'text-[#7C5E32]'
                          }`}
                        >
                          {option.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="sm:max-w-[280px]">
                <label
                  htmlFor="inquiry-guests"
                  className="mb-2 block text-[13.5px] font-medium text-[#211711]"
                >
                  {t.inquiry.fields.guests}
                </label>
                <input
                  id="inquiry-guests"
                  type="number"
                  inputMode="numeric"
                  min={selectedSpace.min}
                  max={selectedSpace.max}
                  step={1}
                  placeholder={t.inquiry.fields.guestsPlaceholder}
                  value={guests}
                  onChange={(e) => {
                    setGuests(e.target.value);
                    if (errorKeys.guests) {
                      setErrorKeys((prev) => ({ ...prev, guests: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(guestsError)}
                  aria-describedby={
                    guestsError ? 'inquiry-guests-error' : undefined
                  }
                  className={`min-h-[48px] w-full rounded-[3px] border bg-[#F8F5EF]/90 px-3.5 text-[16px] tabular-nums text-[#29221D] transition-colors focus:border-[#C9A66B] focus:outline-none focus:ring-1 focus:ring-[#C9A66B]/30 sm:text-[14.5px] ${
                    guestsError
                      ? 'border-[#9A3412]'
                      : 'border-[#29221D]/18 hover:border-[#C9A66B]/75'
                  }`}
                />
                {guestsError && (
                  <p
                    id="inquiry-guests-error"
                    role="alert"
                    className="mt-1.5 text-[12.5px] text-[#9A3412]"
                  >
                    {guestsError}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-2 flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="inquiry-message"
                    className="text-[13.5px] font-medium text-[#211711]"
                  >
                    {t.inquiry.fields.message}
                  </label>
                  <span className="text-[12px] tabular-nums text-[#29221D]/55">
                    {message.length}/600
                  </span>
                </div>
                <textarea
                  id="inquiry-message"
                  rows={3}
                  maxLength={620}
                  placeholder={t.inquiry.fields.messagePlaceholder}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorKeys.message) {
                      setErrorKeys((prev) => ({ ...prev, message: undefined }));
                    }
                  }}
                  aria-invalid={Boolean(messageError)}
                  aria-describedby={
                    messageError ? 'inquiry-message-error' : undefined
                  }
                  className={`w-full resize-y rounded-[3px] border bg-[#F8F5EF]/90 px-3.5 py-3 text-[16px] leading-relaxed text-[#29221D] transition-colors focus:border-[#C9A66B] focus:outline-none focus:ring-1 focus:ring-[#C9A66B]/30 sm:text-[14.5px] ${
                    messageError
                      ? 'border-[#9A3412]'
                      : 'border-[#29221D]/18 hover:border-[#C9A66B]/75'
                  }`}
                />
                {messageError && (
                  <p
                    id="inquiry-message-error"
                    role="alert"
                    className="mt-1.5 text-[12.5px] text-[#9A3412]"
                  >
                    {messageError}
                  </p>
                )}
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center justify-center rounded-[3px] bg-[#211711] px-8 text-[14px] font-medium text-[#F8F5EF] transition-colors duration-250 hover:bg-[#C9A66B] hover:text-[#211711]"
                >
                  {t.inquiry.actions.prepareMessage}
                </button>
              </div>
            </form>

            {previewText !== null && (
              <div
                ref={previewRef}
                className="mt-10 border-t border-[#C9A66B]/45 pt-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="font-serif-hy text-[22px] font-normal text-[#211711]">
                      {t.inquiry.preview.heading}
                    </h3>
                    {previewManuallyEdited && (
                      <span className="rounded-[2px] border border-[#C9A66B]/48 bg-[#C9A66B]/14 px-2 py-0.5 text-[11.5px] font-medium text-[#7C5E32]">
                        {t.inquiry.preview.editedBadge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleRegenerate}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-[13px] text-[#7C5E32] transition-colors hover:text-[#211711]"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <span>{t.inquiry.actions.regenerate}</span>
                  </button>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-[13.5px] leading-relaxed text-[#29221D]/74">
                    {t.inquiry.preview.hint}
                  </p>
                  <span className="text-[12px] tabular-nums text-[#29221D]/55">
                    {previewText.length}/1400
                  </span>
                </div>

                <label htmlFor="inquiry-preview-textarea" className="sr-only">
                  {t.inquiry.preview.heading}
                </label>
                <textarea
                  id="inquiry-preview-textarea"
                  rows={8}
                  maxLength={1400}
                  value={previewText}
                  onChange={(e) => {
                    setPreviewText(e.target.value);
                    setPreviewManuallyEdited(true);
                    setCopied(false);
                  }}
                  aria-invalid={!trimmedPreview}
                  className="mt-3 w-full resize-y rounded-[3px] border border-[#29221D]/20 bg-[#F8F5EF]/95 p-4 text-[16px] leading-[1.75] text-[#29221D] focus:border-[#C9A66B] focus:outline-none focus:ring-1 focus:ring-[#C9A66B]/30 sm:text-[14.5px]"
                />

                {!trimmedPreview && (
                  <p role="alert" className="mt-1.5 text-[12.5px] text-[#9A3412]">
                    {t.inquiry.validation.messageEmpty}
                  </p>
                )}

                {/* Explicit confirmation required before opening external WhatsApp app */}
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-[3px] border border-[#C9A66B]/36 bg-[#E8DED0]/65 px-4 py-3 text-[13px] leading-[1.6] text-[#211711]">
                  <input
                    id="inquiry-confirm-external"
                    type="checkbox"
                    checked={confirmExternalApp}
                    onChange={(e) => {
                      setConfirmExternalApp(e.target.checked);
                      if (e.target.checked) setConfirmError(false);
                    }}
                    aria-invalid={confirmError}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#211711]"
                  />
                  <span>{t.inquiry.preview.confirmExternalLabel}</span>
                </label>
                {confirmError && (
                  <p role="alert" className="mt-1.5 text-[12.5px] text-[#9A3412]">
                    {t.inquiry.preview.confirmExternalError}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {whatsAppUrl && confirmExternalApp ? (
                    <a
                      href={whatsAppUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] bg-[#211711] px-7 text-[14px] font-medium text-[#F8F5EF] transition-colors duration-250 hover:bg-[#C9A66B] hover:text-[#211711]"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-[#E4CFA7] transition-colors"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{t.inquiry.actions.openWhatsApp}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled={!trimmedPreview}
                      aria-disabled={!trimmedPreview || !confirmExternalApp}
                      onClick={() => {
                        if (!trimmedPreview) return;
                        setConfirmError(true);
                        document
                          .getElementById('inquiry-confirm-external')
                          ?.focus();
                      }}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-[3px] bg-[#211711]/45 px-7 text-[14px] font-medium text-[#F8F5EF] transition-colors hover:bg-[#211711]/55 disabled:cursor-not-allowed"
                    >
                      <MessageCircle
                        className="h-4 w-4"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <span>{t.inquiry.actions.openWhatsApp}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => void handleCopyPreview()}
                    disabled={!trimmedPreview}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[3px] border border-[#29221D]/24 bg-transparent px-5 text-[13.5px] text-[#211711] transition-colors hover:border-[#211711] hover:bg-[#211711] hover:text-[#F8F5EF] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {copied ? (
                      <Check
                        className="h-4 w-4 text-[#7C5E32]"
                        strokeWidth={1.6}
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy
                        className="h-4 w-4 text-[#7C5E32]"
                        strokeWidth={1.4}
                        aria-hidden="true"
                      />
                    )}
                    <span aria-live="polite">
                      {copied
                        ? t.inquiry.actions.copiedMessage
                        : t.inquiry.actions.copyMessage}
                    </span>
                  </button>
                </div>

                <p className="mt-4 text-[12.5px] leading-relaxed text-[#7C5E32]">
                  {t.inquiry.disclaimer}
                </p>
              </div>
            )}
          </div>

          <aside
            className={`reveal-item lg:col-span-5 ${
              isVisible ? 'is-visible' : ''
            }`}
            style={{ transitionDelay: isVisible ? '120ms' : '0ms' }}
          >
            <div className="mx-auto w-full max-w-[440px] lg:mx-0 lg:max-w-none">
              <button
                type="button"
                onClick={(event) =>
                  onOpenLightbox('plate-exterior', event.currentTarget)
                }
                aria-label={`${t.media.exterior.caption} — ${t.lightbox.openPhotoHint}`}
                className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-[#211711] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7C5E32]"
              >
                {!exteriorFailed ? (
                  <ResponsiveVenueImage
                    assetKey="exterior"
                    src={exteriorSrc}
                    alt={t.media.exterior.alt}
                    sizes="(max-width: 1023px) 92vw, 38vw"
                    loading="lazy"
                    decoding="async"
                    onError={onExteriorError}
                    className="h-full w-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:group-hover:scale-[1.022]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-[#211711] text-[#E4CFA7]">
                    <span className="font-display text-base">
                      {IMAGE_MANIFEST.exterior.originalFilename}
                    </span>
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-3.5 right-3.5 inline-flex h-[40px] w-[40px] items-center justify-center rounded-[2px] bg-[#211711]/78 text-[#F8F5EF] opacity-0 transition-opacity duration-250 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <Maximize2 className="h-4 w-4" strokeWidth={1.4} />
                </span>
              </button>

              <div className="mt-7 border-t border-[#29221D]/14 pt-6">
                <p className="text-[13px] text-[#7C5E32]">
                  {t.inquiry.location.eyebrow}
                </p>
                <address className="mt-2 flex items-start gap-2.5 not-italic text-[16px] leading-snug text-[#211711]">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#7C5E32]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{t.address}</span>
                </address>

                <div className="mt-5">
                  <a
                    href={VENUE_CONFIG.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-[3px] border border-[#29221D]/24 px-5 text-[14px] font-medium text-[#211711] transition-colors duration-250 hover:border-[#211711] hover:bg-[#211711] hover:text-[#F8F5EF]"
                  >
                    <span>{t.inquiry.actions.directions}</span>
                    <ExternalLink
                      className="h-3.5 w-3.5 opacity-75"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </a>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 border-t border-[#29221D]/12 pt-6">
                  {VENUE_CONFIG.phones.map((phone) => (
                    <a
                      key={phone.raw}
                      href={phone.href}
                      className="group flex min-h-[50px] items-center justify-between gap-3 rounded-[3px] border border-[#29221D]/16 bg-[#F8F5EF]/80 px-4 text-[#211711] transition-colors duration-200 hover:border-[#C9A66B] hover:bg-[#FFFFFF]"
                    >
                      <span className="font-display text-[21px] font-medium leading-none tracking-[0.03em] tabular-nums">
                        {phone.display}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[13px] text-[#7C5E32] transition-colors group-hover:text-[#211711]">
                        <Phone
                          className="h-3.5 w-3.5"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <span>{t.inquiry.actions.callNow}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
