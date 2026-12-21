import { useCallback, useEffect, useRef, useState } from 'react';
import {
  IMAGE_MANIFEST,
  IMAGE_MANIFEST_LIST,
  type ImageAssetKey,
} from '../config/ImageManifest';
import {
  clearAllLocalImages,
  loadAllLocalImages,
  saveLocalImage,
} from '../utils/imageStore';

export type ResolvedImagesMap = Record<ImageAssetKey, string>;
export type LocalOverridesMap = Partial<Record<ImageAssetKey, string>>;

function getBundledSrcMap(): ResolvedImagesMap {
  return {
    hall: IMAGE_MANIFEST.hall.bundledSrc,
    emblem: IMAGE_MANIFEST.emblem.bundledSrc,
    florals: IMAGE_MANIFEST.florals.bundledSrc,
    tables: IMAGE_MANIFEST.tables.bundledSrc,
    stage: IMAGE_MANIFEST.stage.bundledSrc,
    arches: IMAGE_MANIFEST.arches.bundledSrc,
    backdrop: IMAGE_MANIFEST.backdrop.bundledSrc,
    terrace: IMAGE_MANIFEST.terrace.bundledSrc,
    exterior: IMAGE_MANIFEST.exterior.bundledSrc,
  };
}

export interface UseVenueImagesResult {
  images: ResolvedImagesMap;
  localOverrides: LocalOverridesMap;
  isSetupOpen: boolean;
  setIsSetupOpen: (open: boolean) => void;
  importFiles: (files: FileList | File[]) => Promise<{
    imported: ImageAssetKey[];
    unmatched: string[];
  }>;
  resetToBundled: () => Promise<void>;
  handleAssetError: (key: ImageAssetKey) => void;
  failedKeys: ImageAssetKey[];
}

export function useVenueImages(): UseVenueImagesResult {
  const [images, setImages] = useState<ResolvedImagesMap>(getBundledSrcMap);
  const [localOverrides, setLocalOverrides] = useState<LocalOverridesMap>({});
  const [failedKeys, setFailedKeys] = useState<ImageAssetKey[]>([]);
  const [isSetupOpen, setIsSetupOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('setup') === '1';
  });

  const objectUrlsRef = useRef<Partial<Record<ImageAssetKey, string>>>({});

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      Object.values(urls).forEach((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  // Load any previously saved IndexedDB local overrides on mount
  useEffect(() => {
    let active = true;

    loadAllLocalImages().then((records) => {
      if (!active) return;
      const entries = Object.entries(records) as [
        ImageAssetKey,
        { blob: Blob; filename: string } | undefined,
      ][];

      if (entries.length === 0) return;

      const nextUrls: Partial<Record<ImageAssetKey, string>> = {};
      const nextOverrides: LocalOverridesMap = {};

      for (const [key, rec] of entries) {
        if (!rec) continue;
        const previousUrl = objectUrlsRef.current[key];
        if (previousUrl) URL.revokeObjectURL(previousUrl);
        const url = URL.createObjectURL(rec.blob);
        objectUrlsRef.current[key] = url;
        nextUrls[key] = url;
        nextOverrides[key] = rec.filename;
      }

      setImages((prev) => ({ ...prev, ...nextUrls }));
      setLocalOverrides((prev) => ({ ...prev, ...nextOverrides }));
    });

    return () => {
      active = false;
    };
  }, []);

  const importFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    const imported: ImageAssetKey[] = [];
    const unmatched: string[] = [];

    const nextUrls: Partial<Record<ImageAssetKey, string>> = {};
    const nextOverrides: LocalOverridesMap = {};

    for (const file of fileArray) {
      const normalizedName = file.name.trim().toLowerCase();
      const matchedEntry = IMAGE_MANIFEST_LIST.find(
        (entry) => entry.originalFilename.toLowerCase() === normalizedName,
      );

      if (!matchedEntry) {
        unmatched.push(file.name);
        continue;
      }

      const validExtension =
        normalizedName.endsWith('.jpg') ||
        normalizedName.endsWith('.jpeg') ||
        normalizedName.endsWith('.webp');
      if (!validExtension) {
        unmatched.push(file.name);
        continue;
      }

      await saveLocalImage(matchedEntry.key, file);

      const previousUrl = objectUrlsRef.current[matchedEntry.key];
      if (previousUrl) URL.revokeObjectURL(previousUrl);

      const url = URL.createObjectURL(file);
      objectUrlsRef.current[matchedEntry.key] = url;
      nextUrls[matchedEntry.key] = url;
      nextOverrides[matchedEntry.key] = file.name;
      imported.push(matchedEntry.key);
    }

    if (imported.length > 0) {
      setImages((prev) => ({ ...prev, ...nextUrls }));
      setLocalOverrides((prev) => ({ ...prev, ...nextOverrides }));
      setFailedKeys((prev) => prev.filter((k) => !imported.includes(k)));
    }

    return { imported, unmatched };
  }, []);

  const resetToBundled = useCallback(async () => {
    await clearAllLocalImages();
    Object.values(objectUrlsRef.current).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    objectUrlsRef.current = {};
    setImages(getBundledSrcMap());
    setLocalOverrides({});
    setFailedKeys([]);
  }, []);

  const handleAssetError = useCallback((key: ImageAssetKey) => {
    setFailedKeys((prev) => (prev.includes(key) ? prev : [...prev, key]));
  }, []);

  return {
    images,
    localOverrides,
    isSetupOpen,
    setIsSetupOpen,
    importFiles,
    resetToBundled,
    handleAssetError,
    failedKeys,
  };
}
