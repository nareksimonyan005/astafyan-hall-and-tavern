import { useLanguage } from '../i18n/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

interface LanguageSwitcherProps {
  /** 'light' renders on dark/transparent hero backgrounds; 'dark' renders on warm ivory scrolled header. */
  tone: 'light' | 'dark';
  compact?: boolean;
}

export function LanguageSwitcher({
  tone,
  compact = false,
}: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.navigation.languageSwitcherLabel}
      className="inline-flex shrink-0 items-center"
    >
      {SUPPORTED_LANGUAGES.map((item, idx) => {
        const isActive = language === item.code;
        return (
          <div key={item.code} className="inline-flex items-center">
            {idx > 0 && (
              <span
                aria-hidden="true"
                className={`select-none px-1.5 text-[11px] ${
                  tone === 'light'
                    ? 'text-[#F8F5EF]/34'
                    : 'text-[#29221D]/28'
                }`}
              >
                /
              </span>
            )}
            <button
              type="button"
              onClick={() => setLanguage(item.code)}
              aria-pressed={isActive}
              aria-label={item.ariaLabel}
              lang={item.code}
              className={`relative inline-flex shrink-0 items-center justify-center whitespace-nowrap text-[12px] tracking-[0.06em] transition-colors duration-250 ${
                compact ? 'min-h-[38px] px-1' : 'min-h-[44px] px-1.5'
              } ${
                isActive
                  ? tone === 'light'
                    ? 'font-semibold text-[#E4CFA7]'
                    : 'font-semibold text-[#211711]'
                  : tone === 'light'
                    ? 'font-normal text-[#F8F5EF]/70 hover:text-[#F8F5EF]'
                    : 'font-normal text-[#29221D]/56 hover:text-[#211711]'
              }`}
            >
              <span>{item.label}</span>
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-1 bottom-1.5 h-px ${
                    tone === 'light' ? 'bg-[#C9A66B]' : 'bg-[#7C5E32]'
                  }`}
                />
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
