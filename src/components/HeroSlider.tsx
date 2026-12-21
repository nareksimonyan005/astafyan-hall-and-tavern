import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

interface HeroSliderControlsProps {
  currentIndex: number;
  totalSlides: number;
  onPrevious: () => void;
  onNext: () => void;
}

export function HeroSliderControls({
  currentIndex,
  totalSlides,
  onPrevious,
  onNext,
}: HeroSliderControlsProps) {
  const { t } = useLanguage();
  const formattedCurrent = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalSlides).padStart(2, '0');
  const progressRatio = (currentIndex + 1) / totalSlides;

  return (
    <div
      className="flex items-center gap-4 sm:gap-5"
      aria-label={t.hero.controlsLabel}
    >
      <div className="flex items-center gap-3.5">
        <span className="font-display text-[15px] leading-none tracking-[0.06em] tabular-nums text-[#F8F5EF]/95">
          <span>{formattedCurrent}</span>
          <span className="mx-1.5 text-[#C9A66B]/80">/</span>
          <span className="text-[#F8F5EF]/58">{formattedTotal}</span>
        </span>
        <div
          className="relative h-px w-16 overflow-hidden bg-[#F8F5EF]/26 sm:w-20"
          aria-hidden="true"
        >
          <div
            className="absolute inset-0 origin-left bg-[#C9A66B] transition-transform duration-600 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onPrevious}
          aria-label={t.hero.previousSlide}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[2px] border border-[#F8F5EF]/34 bg-[#211711]/38 text-[#F8F5EF] transition-colors duration-300 hover:border-[#C9A66B] hover:bg-[#211711]/70 hover:text-[#E4CFA7]"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.45} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onNext}
          aria-label={t.hero.nextSlide}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[2px] border border-[#F8F5EF]/34 bg-[#211711]/38 text-[#F8F5EF] transition-colors duration-300 hover:border-[#C9A66B] hover:bg-[#211711]/70 hover:text-[#E4CFA7]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.45} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
