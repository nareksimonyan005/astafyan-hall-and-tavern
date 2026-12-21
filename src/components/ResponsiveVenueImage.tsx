import {
  IMAGE_MANIFEST,
  type ImageAssetKey,
} from '../config/ImageManifest';

interface ResponsiveVenueImageProps {
  assetKey: ImageAssetKey;
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  draggable?: boolean;
  onError?: () => void;
}

/**
 * Renders responsive WebP variants via <picture> whenever the bundled asset
 * is active, while keeping original files and local ?setup=1 overrides working.
 */
export function ResponsiveVenueImage({
  assetKey,
  src,
  alt,
  sizes,
  className,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  draggable,
  onError,
}: ResponsiveVenueImageProps) {
  const entry = IMAGE_MANIFEST[assetKey];
  const isBundled = src === entry.bundledSrc;
  const useWebpVariants = Boolean(entry.webpSrcSet && isBundled);
  const resolvedFallbackSrc =
    isBundled && entry.fallbackSrc ? entry.fallbackSrc : src;

  if (useWebpVariants) {
    return (
      <picture className="contents">
        <source type="image/webp" srcSet={entry.webpSrcSet} sizes={sizes} />
        <img
          src={resolvedFallbackSrc}
          alt={alt}
          width={entry.width}
          height={entry.height}
          loading={loading}
          decoding={decoding}
          fetchPriority={fetchPriority}
          referrerPolicy="no-referrer"
          draggable={draggable}
          onError={onError}
          className={className}
        />
      </picture>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={entry.width}
      height={entry.height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      draggable={draggable}
      onError={onError}
      className={className}
    />
  );
}
