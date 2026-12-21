import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactDialog } from './components/ContactDialog';
import { ContactSection } from './components/ContactSection';
import { GalleryLightbox } from './components/GalleryLightbox';
import { GallerySection } from './components/GallerySection';
import { Hall3DSection } from './components/Hall3DSection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ImageSetupDrawer } from './components/ImageSetupDrawer';
import { InquirySection } from './components/InquirySection';
import { IntroductionSection } from './components/IntroductionSection';
import { MobileActionBar } from './components/MobileActionBar';
import { SpacesSection } from './components/SpacesSection';
import { VenueInfoStrip } from './components/VenueInfoStrip';
import { GALLERY_PLATES } from './config/ImageManifest';
import { useVenueImages } from './hooks/useVenueImages';
import { LanguageProvider } from './i18n/LanguageContext';

function AstafyanAppShell() {
  const {
    images,
    localOverrides,
    isSetupOpen,
    setIsSetupOpen,
    importFiles,
    resetToBundled,
    handleAssetError,
    failedKeys,
  } = useVenueImages();

  const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [is3DFullscreen, setIs3DFullscreen] = useState(false);
  const [isFormFieldFocused, setIsFormFieldFocused] = useState(false);
  const [inquirySpaceRequest, setInquirySpaceRequest] = useState<{
    space: 'hall' | 'pavilion';
    token: number;
  } | null>(null);
  const [lightboxPlates, setLightboxPlates] = useState(GALLERY_PLATES);
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(
    null,
  );
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const lastLightboxTriggerRef = useRef<HTMLElement | null>(null);
  const inquirySeqRef = useRef(0);

  // Hide the compact mobile action bar while the soft keyboard is likely open on form fields
  useEffect(() => {
    const isEditableField = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
    };

    const handleFocusIn = (event: FocusEvent) => {
      if (isEditableField(event.target)) {
        setIsFormFieldFocused(true);
      }
    };

    const handleFocusOut = (event: FocusEvent) => {
      if (isEditableField(event.target)) {
        window.setTimeout(() => {
          setIsFormFieldFocused(isEditableField(document.activeElement));
        }, 40);
      }
    };

    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  const handleOpenContactDialog = useCallback(
    (triggerEl: HTMLElement | null) => {
      lastTriggerRef.current = triggerEl;
      setIsContactDialogOpen(true);
    },
    [],
  );

  const handleCloseContactDialog = useCallback(() => {
    setIsContactDialogOpen(false);
    const trigger = lastTriggerRef.current;
    if (trigger) {
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  const handleOpenLightbox = useCallback(
    (
      plateId: string,
      triggerEl: HTMLElement | null,
      scopePlates?: typeof GALLERY_PLATES,
    ) => {
      const activeList =
        scopePlates && scopePlates.length > 0 ? scopePlates : GALLERY_PLATES;
      const idx = activeList.findIndex((plate) => plate.id === plateId);
      if (idx === -1) return;
      lastLightboxTriggerRef.current = triggerEl;
      setLightboxPlates(activeList);
      setActiveLightboxIndex(idx);
    },
    [],
  );

  const handleCloseLightbox = useCallback(() => {
    setActiveLightboxIndex(null);
    const trigger = lastLightboxTriggerRef.current;
    if (trigger) {
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  const handleInquireSpace = useCallback((space: 'hall' | 'pavilion') => {
    inquirySeqRef.current += 1;
    setInquirySpaceRequest({ space, token: inquirySeqRef.current });
    const el = document.getElementById('inquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const shouldHideMobileBar =
    isContactDialogOpen ||
    isMobileMenuOpen ||
    is3DFullscreen ||
    isSetupOpen ||
    activeLightboxIndex !== null ||
    isFormFieldFocused;

  return (
    <div className="min-h-svh w-full bg-[#F8F5EF] text-[#29221D]">
      <Header
        emblemSrc={images.emblem}
        emblemFailed={failedKeys.includes('emblem')}
        onEmblemError={() => handleAssetError('emblem')}
        onMenuOpenChange={setIsMobileMenuOpen}
      />

      <main>
        {/* 1. Hero */}
        <HeroSection
          images={images}
          failedKeys={failedKeys}
          onAssetError={handleAssetError}
        />

        {/* 2. Essential venue information */}
        <VenueInfoStrip />

        {/* 3. Short venue introduction */}
        <IntroductionSection
          floralsSrc={images.florals}
          floralsFailed={failedKeys.includes('florals')}
          onFloralsError={() => handleAssetError('florals')}
          onOpenContactDialog={handleOpenContactDialog}
        />

        {/* 4. Interactive 3D experience */}
        <Hall3DSection
          images={images}
          failedKeys={failedKeys}
          onAssetError={handleAssetError}
          onOpenLightbox={handleOpenLightbox}
          onFullscreenChange={setIs3DFullscreen}
        />

        {/* 5. Event halls and pavilions */}
        <SpacesSection
          images={images}
          failedKeys={failedKeys}
          onAssetError={handleAssetError}
          onOpenLightbox={handleOpenLightbox}
          onInquireSpace={handleInquireSpace}
        />

        {/* 6. Curated editorial photo gallery */}
        <GallerySection
          images={images}
          failedKeys={failedKeys}
          onAssetError={handleAssetError}
          onOpenLightbox={handleOpenLightbox}
        />

        {/* 7. Visit inquiry */}
        <InquirySection
          exteriorSrc={images.exterior}
          exteriorFailed={failedKeys.includes('exterior')}
          onExteriorError={() => handleAssetError('exterior')}
          onOpenLightbox={handleOpenLightbox}
          selectedSpaceRequest={inquirySpaceRequest}
        />
      </main>

      {/* 8. Contact and footer */}
      <ContactSection
        emblemSrc={images.emblem}
        emblemFailed={failedKeys.includes('emblem')}
        onEmblemError={() => handleAssetError('emblem')}
      />

      <MobileActionBar hidden={shouldHideMobileBar} />

      <ContactDialog
        isOpen={isContactDialogOpen}
        onClose={handleCloseContactDialog}
      />

      <GalleryLightbox
        plates={lightboxPlates}
        activeIndex={activeLightboxIndex}
        images={images}
        failedKeys={failedKeys}
        onAssetError={handleAssetError}
        onChangeIndex={setActiveLightboxIndex}
        onClose={handleCloseLightbox}
      />

      <ImageSetupDrawer
        isOpen={isSetupOpen}
        onClose={() => setIsSetupOpen(false)}
        images={images}
        localOverrides={localOverrides}
        onImportFiles={importFiles}
        onResetToBundled={resetToBundled}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AstafyanAppShell />
    </LanguageProvider>
  );
}
