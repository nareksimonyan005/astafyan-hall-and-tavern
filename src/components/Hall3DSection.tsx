import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Box,
  Compass,
  Expand,
  Eye,
  EyeOff,
  Layers,
  LayoutGrid,
  MapPin,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import {
  IMAGE_MANIFEST,
  type ImageAssetKey,
} from '../config/ImageManifest';
import { type ResolvedImagesMap } from '../hooks/useVenueImages';
import { useLanguage } from '../i18n/LanguageContext';
import { type LightingModeId } from './three/ballroomScene';
import {
  BALLROOM_HOTSPOTS,
  getHotspotById,
  type CameraModeId,
  type HotspotId,
} from './three/viewpoints';
import { ResponsiveVenueImage } from './ResponsiveVenueImage';

const LazyBallroomViewport3D = lazy(
  () => import('./three/BallroomViewport3D'),
);

const CAMERA_MODES: CameraModeId[] = ['isometric', 'interior', 'floorplan'];

interface Hall3DSectionProps {
  images: ResolvedImagesMap;
  failedKeys: ImageAssetKey[];
  onAssetError: (key: ImageAssetKey) => void;
  onOpenLightbox: (plateId: string, triggerEl: HTMLElement | null) => void;
  onFullscreenChange?: (isFullscreen: boolean) => void;
}

export function Hall3DSection({
  images,
  failedKeys,
  onAssetError,
  onOpenLightbox,
  onFullscreenChange,
}: Hall3DSectionProps) {
  const { t } = useLanguage();
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewerShellRef = useRef<HTMLDivElement | null>(null);
  const zoomSeqRef = useRef(0);

  const [isVisible, setIsVisible] = useState(false);
  const [isActivated, setIsActivated] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);

  const [cameraMode, setCameraMode] = useState<CameraModeId>('isometric');
  const [lightingMode, setLightingMode] = useState<LightingModeId>('evening');
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>(null);
  const [showHotspots, setShowHotspots] = useState(true);
  const [showRoof, setShowRoof] = useState(true);
  const [resetToken, setResetToken] = useState(0);
  const [zoomCommand, setZoomCommand] = useState<{
    id: number;
    direction: 'in' | 'out';
  } | null>(null);

  const [isNativeFullscreen, setIsNativeFullscreen] = useState(false);
  const [isCssFullscreen, setIsCssFullscreen] = useState(false);
  const isFullscreen = isNativeFullscreen || isCssFullscreen;

  useEffect(() => {
    onFullscreenChange?.(isFullscreen);
  }, [isFullscreen, onFullscreenChange]);

  // Reveal animation observer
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

  // Track native fullscreen changes
  useEffect(() => {
    const onFullscreenChange = () => {
      const shell = viewerShellRef.current;
      setIsNativeFullscreen(Boolean(shell && document.fullscreenElement === shell));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () =>
      document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  // CSS fullscreen fallback: lock body scroll and allow Escape exit
  useEffect(() => {
    if (!isCssFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsCssFullscreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCssFullscreen]);

  const handleWebGLUnavailable = useCallback(() => {
    setWebglUnavailable(true);
    setLoadProgress(100);
  }, []);

  const handleLoadProgress = useCallback((progress: number) => {
    setLoadProgress((prev) => (progress > prev ? progress : prev));
  }, []);

  const handleLaunch = () => {
    setLoadProgress(10);
    setIsActivated(true);
  };

  const handleSelectMode = (mode: CameraModeId) => {
    setCameraMode(mode);
    setActiveHotspot(null);
  };

  const handleSelectHotspot = useCallback((id: HotspotId) => {
    setActiveHotspot(id);
  }, []);

  const handleResetCamera = () => {
    setCameraMode('isometric');
    setActiveHotspot(null);
    setShowHotspots(true);
    setShowRoof(true);
    setResetToken((prev) => prev + 1);
  };

  const handleZoom = (direction: 'in' | 'out') => {
    zoomSeqRef.current += 1;
    setZoomCommand({ id: zoomSeqRef.current, direction });
  };

  const handleToggleFullscreen = async () => {
    const shell = viewerShellRef.current;
    if (!shell) return;

    if (isNativeFullscreen) {
      try {
        await document.exitFullscreen();
      } catch {
        setIsNativeFullscreen(false);
      }
      return;
    }

    if (isCssFullscreen) {
      setIsCssFullscreen(false);
      return;
    }

    if (typeof shell.requestFullscreen === 'function') {
      try {
        await shell.requestFullscreen();
        return;
      } catch {
        // Fallback for browsers refusing requestFullscreen (e.g., iOS Safari / iframe policies)
      }
    }
    setIsCssFullscreen(true);
  };

  const hotspotLabels = useMemo<Record<HotspotId, string>>(
    () => ({
      stage: t.model3d.hotspots.stage.label,
      dancefloor: t.model3d.hotspots.dancefloor.label,
      chandeliers: t.model3d.hotspots.chandeliers.label,
      tables: t.model3d.hotspots.tables.label,
      florals: t.model3d.hotspots.florals.label,
    }),
    [t],
  );

  const selectedHotspotDef = activeHotspot ? getHotspotById(activeHotspot) : null;
  const fallbackHotspotDef = selectedHotspotDef ?? BALLROOM_HOTSPOTS[1];
  const selectedHotspotText = activeHotspot
    ? t.model3d.hotspots[activeHotspot]
    : null;
  const selectedPhotoEntry = selectedHotspotDef
    ? IMAGE_MANIFEST[selectedHotspotDef.photoAssetKey]
    : null;
  const selectedPhotoLocalized = selectedHotspotDef
    ? t.media[selectedHotspotDef.photoAssetKey]
    : null;
  const selectedPhotoFailed = selectedHotspotDef
    ? failedKeys.includes(selectedHotspotDef.photoAssetKey)
    : false;

  const isLoading = isActivated && !webglUnavailable && loadProgress < 100;

  return (
    <section
      id="model-3d"
      ref={sectionRef}
      aria-labelledby="model-3d-heading"
      className="surface-espresso relative scroll-mt-[76px] overflow-hidden border-y border-[#C9A66B]/22 text-[#F8F5EF]"
    >
      {/* Subtle architectural arched-window motif echoing Astafyan Hall */}
      <svg
        aria-hidden="true"
        viewBox="0 0 360 480"
        fill="none"
        className="pointer-events-none absolute -left-24 top-10 hidden h-[520px] w-[380px] text-[#C9A66B] opacity-[0.045] xl:block"
      >
        <path
          d="M28 480V196C28 102 96 28 180 28C264 28 332 102 332 196V480"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path
          d="M62 480V200C62 122 115 62 180 62C245 62 298 122 298 200V480"
          stroke="currentColor"
          strokeWidth="0.7"
        />
      </svg>

      <div className="relative mx-auto max-w-[1520px] px-4 py-16 sm:px-6 md:px-10 md:py-20 lg:py-24">
        {/* Refined editorial header on dark espresso */}
        <header
          className={`reveal-item flex flex-col justify-between gap-5 pb-7 md:flex-row md:items-end md:pb-10 ${
            isVisible ? 'is-visible' : ''
          }`}
        >
          <div className="max-w-[660px]">
            <div
              aria-hidden="true"
              className={`champagne-rule mb-5 h-px w-14 bg-[#C9A66B] ${
                isVisible ? 'is-visible' : ''
              }`}
            />
            <h2
              id="model-3d-heading"
              className="font-serif-hy text-[clamp(30px,3.4vw,46px)] font-normal leading-[1.18] text-[#F8F5EF] [text-wrap:balance]"
            >
              {t.model3d.heading}
            </h2>
            <p className="mt-3 max-w-[60ch] text-[14.5px] leading-[1.72] text-[#F8F5EF]/78 sm:text-[15.5px]">
              {t.model3d.subtitle}
            </p>
          </div>

          <p className="max-w-[36ch] text-[12.5px] leading-[1.6] text-[#E4CFA7]/84 md:text-right">
            {t.model3d.disclaimerLine1}{' '}
            <span className="hidden sm:inline">{t.model3d.disclaimerLine2}</span>
          </p>
        </header>

        {!isActivated ? (
          /* Pre-activation full-width architectural preview framed with fine champagne hairline */
          <div
            className={`reveal-item overflow-hidden rounded-[2px] border border-[#C9A66B]/34 bg-[#191715] shadow-[0_24px_64px_rgba(12,8,5,0.45)] ${
              isVisible ? 'is-visible' : ''
            }`}
          >
            <div className="relative h-[400px] w-full sm:h-[480px] lg:h-[540px]">
              {!failedKeys.includes('stage') && (
                <ResponsiveVenueImage
                  assetKey="stage"
                  src={images.stage}
                  alt={t.media.stage.alt}
                  sizes="(max-width: 1023px) 96vw, 1440px"
                  loading="lazy"
                  decoding="async"
                  onError={() => onAssetError('stage')}
                  className="h-full w-full object-cover object-center opacity-76 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:hover:scale-[1.015]"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(33,23,17,0.3)_0%,rgba(25,18,12,0.68)_100%)]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                <button
                  type="button"
                  onClick={handleLaunch}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[2px] bg-[#C9A66B] px-8 text-[15px] font-medium tracking-[0.01em] text-[#211711] shadow-[0_14px_36px_rgba(15,10,6,0.4)] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#E4CFA7] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E4CFA7]"
                >
                  <Box
                    className="h-4.5 w-4.5 text-[#211711]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>{t.model3d.launchButton}</span>
                </button>
                <p className="mt-4 max-w-[46ch] text-[13.5px] leading-[1.6] text-[#F8F5EF]/88">
                  {t.model3d.launchHint}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Dominant 3D Viewport Shell (fine champagne border, dark espresso frame) */}
            <div
              ref={viewerShellRef}
              className={
                isCssFullscreen
                  ? 'fixed inset-0 z-50 flex h-svh w-screen flex-col bg-[#211711] pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]'
                  : isNativeFullscreen
                    ? 'flex h-screen w-screen flex-col bg-[#211711]'
                    : `flex flex-col overflow-hidden rounded-[2px] border border-[#C9A66B]/34 shadow-[0_24px_64px_rgba(12,8,5,0.46)] transition-colors duration-700 ${
                        lightingMode === 'evening' ? 'bg-[#211B20]' : 'bg-[#B9AEA0]'
                      }`
              }
            >
              {/* WebGL Canvas Area */}
              <div
                className={
                  isFullscreen
                    ? `relative min-h-0 flex-1 w-full transition-colors duration-700 ${
                        lightingMode === 'evening' ? 'bg-[#211B20]' : 'bg-[#B9AEA0]'
                      }`
                    : `relative h-[460px] w-full transition-colors duration-700 sm:h-[560px] lg:h-[640px] ${
                        lightingMode === 'evening' ? 'bg-[#211B20]' : 'bg-[#B9AEA0]'
                      }`
                }
              >
                {!webglUnavailable ? (
                  <>
                    <Suspense
                      fallback={
                        <div
                          className={`h-full w-full ${
                            lightingMode === 'evening' ? 'bg-[#211B20]' : 'bg-[#B9AEA0]'
                          }`}
                          aria-hidden="true"
                        />
                      }
                    >
                      <LazyBallroomViewport3D
                        cameraMode={cameraMode}
                        lightingMode={lightingMode}
                        activeHotspot={activeHotspot}
                        resetToken={resetToken}
                        showHotspots={showHotspots}
                        showRoof={showRoof}
                        hotspotLabels={hotspotLabels}
                        zoomCommand={zoomCommand}
                        ariaLabel={t.model3d.canvasAriaLabel}
                        onSelectHotspot={handleSelectHotspot}
                        onWebGLUnavailable={handleWebGLUnavailable}
                        onLoadProgress={handleLoadProgress}
                      />
                    </Suspense>

                    {/* Honest staged loading progress overlay (solid RGBA, zero backdrop-blur) */}
                    {isLoading && (
                      <div
                        role="status"
                        aria-live="polite"
                        className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#211B20] px-6 text-center"
                      >
                        <Box
                          className="h-6 w-6 text-[#E3C28E]"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                        <p className="mt-3 text-[14.5px] font-medium text-[#FAF6EF]">
                          {t.model3d.loadingLabel}
                        </p>
                        <div className="mt-3 h-[3px] w-56 overflow-hidden rounded-full bg-[#FAF6EF]/16">
                          <div
                            className="h-full bg-[#E3C28E] transition-[width] duration-200 ease-out"
                            style={{ width: `${Math.max(loadProgress, 10)}%` }}
                          />
                        </div>
                        <p className="mt-2 font-display text-[13px] tracking-wider text-[#FAF6EF]/72">
                          {Math.round(loadProgress)}%
                        </p>
                      </div>
                    )}

                    {/* Top-right compact solid-RGBA utility cluster (no backdrop-blur over WebGL) */}
                    {!isLoading && (
                      <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5 sm:right-4 sm:top-4">
                        <button
                          type="button"
                          onClick={() => handleZoom('in')}
                          aria-label={t.model3d.zoomIn}
                          title={t.model3d.zoomIn}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] transition-colors hover:border-[#E3C28E] hover:bg-[#2D1B0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E]"
                        >
                          <Plus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleZoom('out')}
                          aria-label={t.model3d.zoomOut}
                          title={t.model3d.zoomOut}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] transition-colors hover:border-[#E3C28E] hover:bg-[#2D1B0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E]"
                        >
                          <Minus className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
                        </button>
                        {cameraMode === 'isometric' && activeHotspot === null && (
                          <button
                            type="button"
                            onClick={() => setShowRoof((prev) => !prev)}
                            aria-pressed={!showRoof}
                            aria-label={
                              showRoof ? t.model3d.hideRoof : t.model3d.showRoof
                            }
                            title={
                              showRoof ? t.model3d.hideRoof : t.model3d.showRoof
                            }
                            className={`inline-flex h-10 w-10 items-center justify-center rounded-[3px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                              !showRoof
                                ? 'border-[#E3C28E] bg-[#2D1B0D] text-[#E3C28E]'
                                : 'border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] hover:border-[#E3C28E] hover:bg-[#2D1B0D]'
                            }`}
                          >
                            <Layers className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowHotspots((prev) => !prev)}
                          aria-pressed={showHotspots}
                          aria-label={
                            showHotspots
                              ? t.model3d.hideHotspots
                              : t.model3d.showHotspots
                          }
                          title={
                            showHotspots
                              ? t.model3d.hideHotspots
                              : t.model3d.showHotspots
                          }
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-[3px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                            showHotspots
                              ? 'border-[#E3C28E] bg-[#2D1B0D] text-[#E3C28E]'
                              : 'border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] hover:border-[#E3C28E] hover:bg-[#2D1B0D]'
                          }`}
                        >
                          {showHotspots ? (
                            <Eye className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={handleResetCamera}
                          aria-label={t.model3d.resetCamera}
                          title={t.model3d.resetCamera}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] transition-colors hover:border-[#E3C28E] hover:bg-[#2D1B0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E]"
                        >
                          <RotateCcw className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={handleToggleFullscreen}
                          aria-pressed={isFullscreen}
                          aria-label={
                            isFullscreen
                              ? t.model3d.exitFullscreen
                              : t.model3d.enterFullscreen
                          }
                          title={
                            isFullscreen
                              ? t.model3d.exitFullscreen
                              : t.model3d.enterFullscreen
                          }
                          className="inline-flex h-10 w-10 items-center justify-center rounded-[3px] border border-[#E3C28E]/40 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] transition-colors hover:border-[#E3C28E] hover:bg-[#2D1B0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E]"
                        >
                          {isFullscreen ? (
                            <Minimize2 className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          ) : (
                            <Expand className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}

                    {/* Inline authentic photo card when fullscreen + hotspot selected */}
                    {isFullscreen &&
                      selectedHotspotDef &&
                      selectedHotspotText &&
                      selectedPhotoEntry &&
                      selectedPhotoLocalized && (
                        <div className="absolute bottom-4 left-4 z-10 w-[min(340px,calc(100vw-32px))] overflow-hidden rounded-[3px] border border-[#E3C28E]/45 bg-[rgba(35,22,12,0.94)] text-[#FAF6EF] shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
                          <div className="flex items-start justify-between gap-2 px-3.5 pt-3">
                            <p className="text-[11px] uppercase tracking-[0.12em] text-[#E3C28E]">
                              {t.model3d.photoReferenceLabel}
                            </p>
                            <button
                              type="button"
                              onClick={() => setActiveHotspot(null)}
                              aria-label={t.model3d.closePhotoLabel}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#FAF6EF]/78 transition-colors hover:bg-[#FAF6EF]/10 hover:text-[#FAF6EF]"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="flex gap-3 p-3.5 pt-2">
                            {!selectedPhotoFailed && (
                              <ResponsiveVenueImage
                                assetKey={selectedHotspotDef.photoAssetKey}
                                src={images[selectedHotspotDef.photoAssetKey]}
                                alt={selectedPhotoLocalized.alt}
                                sizes="96px"
                                loading="lazy"
                                decoding="async"
                                className="h-20 w-24 shrink-0 rounded-[2px] object-cover"
                              />
                            )}
                            <div className="min-w-0">
                              <h3 className="font-serif-hy text-[16px] leading-snug text-[#FAF6EF]">
                                {selectedHotspotText.label}
                              </h3>
                              <p className="mt-1 line-clamp-3 text-[12px] leading-[1.55] text-[#FAF6EF]/78">
                                {selectedHotspotText.description}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                  </>
                ) : (
                  /* Meaningful WebGL-unavailable fallback using authentic venue photo */
                  <div className="flex h-full w-full flex-col items-center justify-center bg-[#2C2019] p-6 text-center">
                    {!failedKeys.includes(fallbackHotspotDef.photoAssetKey) && (
                      <ResponsiveVenueImage
                        assetKey={fallbackHotspotDef.photoAssetKey}
                        src={images[fallbackHotspotDef.photoAssetKey]}
                        alt={t.media[fallbackHotspotDef.photoAssetKey].alt}
                        sizes="(max-width: 639px) 92vw, 600px"
                        loading="lazy"
                        decoding="async"
                        className="max-h-[320px] w-auto rounded-[2px] object-contain sm:max-h-[420px]"
                      />
                    )}
                    <p className="mt-5 max-w-[48ch] text-[14px] leading-relaxed text-[#E4CFA7]">
                      {t.model3d.webglFallbackNotice}
                    </p>
                  </div>
                )}
              </div>

              {/* Unified Bottom Control Dock (placed outside the canvas so nothing obstructs the model) */}
              <div className="shrink-0 border-t border-[#C9A66B]/22 bg-[#211711] px-3 py-3 text-[#F8F5EF] sm:px-5">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  {/* Lighting Mood Toggle (Evening default / Natural Daylight) + Camera Modes */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div
                      role="tablist"
                      aria-label={t.model3d.modesGroupLabel}
                      className="flex flex-wrap items-center gap-1.5"
                      onKeyDown={(event) => {
                        const currentIdx = CAMERA_MODES.indexOf(cameraMode);
                        let nextIdx = -1;
                        if (event.key === 'ArrowRight') {
                          nextIdx = (currentIdx + 1) % CAMERA_MODES.length;
                        } else if (event.key === 'ArrowLeft') {
                          nextIdx =
                            (currentIdx - 1 + CAMERA_MODES.length) %
                            CAMERA_MODES.length;
                        } else if (event.key === 'Home') {
                          nextIdx = 0;
                        } else if (event.key === 'End') {
                          nextIdx = CAMERA_MODES.length - 1;
                        }
                        if (nextIdx !== -1) {
                          event.preventDefault();
                          handleSelectMode(CAMERA_MODES[nextIdx]);
                          const btn =
                            event.currentTarget.querySelectorAll<HTMLButtonElement>(
                              '[role="tab"]',
                            )[nextIdx];
                          btn?.focus();
                        }
                      }}
                    >
                      {CAMERA_MODES.map((mode) => {
                        const isActive = mode === cameraMode && activeHotspot === null;
                        const ModeIcon =
                          mode === 'isometric'
                            ? Box
                            : mode === 'interior'
                              ? Compass
                              : LayoutGrid;
                        return (
                          <button
                            key={mode}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            tabIndex={mode === cameraMode ? 0 : -1}
                            onClick={() => handleSelectMode(mode)}
                            className={`inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-[3px] px-3.5 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                              isActive
                                ? 'bg-[#E3C28E] font-medium text-[#211A16]'
                                : 'border border-[#E3C28E]/28 text-[#FAF6EF]/88 hover:border-[#E3C28E]/70 hover:text-[#FAF6EF]'
                            }`}
                          >
                            <ModeIcon
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={1.6}
                              aria-hidden="true"
                            />
                            <span>{t.model3d.cameraModes[mode]}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      aria-hidden="true"
                      className="hidden h-6 w-px bg-[#E3C28E]/22 sm:block"
                    />

                    {/* Day / Evening simulated lighting toggle */}
                    <div
                      role="group"
                      aria-label={t.model3d.lightingModesGroupLabel}
                      className="inline-flex items-center rounded-[3px] border border-[#E3C28E]/28 p-0.5"
                    >
                      <button
                        type="button"
                        aria-pressed={lightingMode === 'evening'}
                        onClick={() => setLightingMode('evening')}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-[2px] px-3 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                          lightingMode === 'evening'
                            ? 'bg-[#3E2715] font-medium text-[#E3C28E]'
                            : 'text-[#FAF6EF]/78 hover:text-[#FAF6EF]'
                        }`}
                      >
                        <Moon
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span>{t.model3d.lightingModes.evening}</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={lightingMode === 'day'}
                        onClick={() => setLightingMode('day')}
                        className={`inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-[2px] px-3 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                          lightingMode === 'day'
                            ? 'bg-[#E3C28E] font-medium text-[#211A16]'
                            : 'text-[#FAF6EF]/78 hover:text-[#FAF6EF]'
                        }`}
                      >
                        <Sun
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={1.6}
                          aria-hidden="true"
                        />
                        <span>{t.model3d.lightingModes.day}</span>
                      </button>
                    </div>
                  </div>

                  {/* Interactive Hotspot Quick-Jump Controls (hide chandeliers in floor-plan mode or when roof is hidden in isometric view) */}
                  <div
                    role="group"
                    aria-label={t.model3d.hotspotsGroupLabel}
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {BALLROOM_HOTSPOTS.filter((hs) => {
                      if (
                        hs.id === 'chandeliers' &&
                        (cameraMode === 'floorplan' ||
                          (!showRoof &&
                            cameraMode === 'isometric' &&
                            activeHotspot === null))
                      ) {
                        return false;
                      }
                      return true;
                    }).map((hs) => {
                      const displayIndex =
                        BALLROOM_HOTSPOTS.findIndex((item) => item.id === hs.id) +
                        1;
                      const isSelected = activeHotspot === hs.id;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => handleSelectHotspot(hs.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-[3px] border px-3 text-[12.5px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                            isSelected
                              ? 'border-[#E3C28E] bg-[#3E2715] font-medium text-[#E3C28E]'
                              : 'border-[#FAF6EF]/18 bg-transparent text-[#FAF6EF]/80 hover:border-[#E3C28E]/60 hover:text-[#FAF6EF]'
                          }`}
                        >
                          <span className="font-display text-[12px] leading-none text-[#E3C28E]">
                            {displayIndex}
                          </span>
                          <span>{t.model3d.hotspots[hs.id].label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle interaction hint line + lighting simulation disclaimer */}
            <div className="flex flex-col justify-between gap-2 text-[12.5px] text-[#F8F5EF]/68 md:flex-row md:items-center">
              <p className="inline-flex items-center gap-1.5">
                <MapPin
                  className="h-3.5 w-3.5 shrink-0 text-[#C9A66B]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>{t.model3d.interactionHint}</span>
              </p>
              <p className="text-[12px] text-[#E4CFA7]/82 md:text-right">
                {t.model3d.lightingSimulationNote}
              </p>
            </div>

            {/* Matching Authentic Venue Photo Reference Panel (opens below viewport when a hotspot is selected) */}
            {selectedHotspotDef &&
              selectedHotspotText &&
              selectedPhotoEntry &&
              selectedPhotoLocalized && (
                <div className="grid grid-cols-1 items-center gap-5 rounded-[2px] border border-[#C9A66B]/26 bg-[#2C2019] p-4 sm:p-5 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <button
                      type="button"
                      onClick={(event) =>
                        onOpenLightbox(
                          selectedHotspotDef.galleryPlateId,
                          event.currentTarget,
                        )
                      }
                      aria-label={`${selectedHotspotText.label} — ${t.lightbox.openPhotoHint}`}
                      className="group relative block aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#191715] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A66B]"
                    >
                      {!selectedPhotoFailed ? (
                        <ResponsiveVenueImage
                          key={selectedHotspotDef.photoAssetKey}
                          assetKey={selectedHotspotDef.photoAssetKey}
                          src={images[selectedHotspotDef.photoAssetKey]}
                          alt={selectedPhotoLocalized.alt}
                          sizes="(max-width: 767px) 92vw, 32vw"
                          loading="lazy"
                          decoding="async"
                          onError={() =>
                            onAssetError(selectedHotspotDef.photoAssetKey)
                          }
                          className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-[#211711] text-[#E4CFA7]">
                          <span className="font-display text-sm">
                            {selectedPhotoEntry.originalFilename}
                          </span>
                        </div>
                      )}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-[2px] bg-[#211711]/86 text-[#F8F5EF] opacity-0 transition-opacity duration-250 group-hover:opacity-100 group-focus-visible:opacity-100"
                      >
                        <Maximize2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                      </span>
                    </button>
                  </div>

                  <div className="flex items-start justify-between gap-4 md:col-span-8">
                    <div>
                      <p className="text-[12px] uppercase tracking-[0.12em] text-[#C9A66B]">
                        {t.model3d.photoReferenceLabel}
                      </p>
                      <h3 className="mt-1.5 font-serif-hy text-[22px] font-normal text-[#F8F5EF]">
                        {selectedHotspotText.label}
                      </h3>
                      <p className="mt-2 max-w-[60ch] text-[14.5px] leading-[1.72] text-[#F8F5EF]/78">
                        {selectedHotspotText.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      aria-label={t.model3d.closePhotoLabel}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[2px] border border-[#C9A66B]/28 text-[#F8F5EF]/78 transition-colors hover:border-[#C9A66B] hover:text-[#E4CFA7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A66B]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
          </div>
        )}
      </div>
    </section>
  );
}
