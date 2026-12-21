export type ImageAssetKey =
  | 'hall'
  | 'emblem'
  | 'florals'
  | 'tables'
  | 'stage'
  | 'arches'
  | 'backdrop'
  | 'terrace'
  | 'exterior';

export type GallerySectionId = 'halls' | 'pavilions';

export type GalleryFilterId =
  | 'all'
  | 'ballroom'
  | 'stage'
  | 'tables'
  | 'decorations'
  | 'pavilions';

export type GalleryCategoryId = Exclude<GalleryFilterId, 'all'>;

export interface ImageManifestEntry {
  key: ImageAssetKey;
  /** Original logical filename for exact matching during local demo import (?setup=1). */
  originalFilename: string;
  /** Accepted MIME types for local demo import. */
  acceptedMimeTypes: string[];
  /** Bundled workspace asset path served directly from /public/assets/aistudio/. */
  bundledSrc: string;
  /** Responsive WebP srcSet generated from the preserved original photograph. */
  webpSrcSet?: string;
  /** Optional compressed JPEG fallback for non-WebP browsers (original file stays preserved at bundledSrc). */
  fallbackSrc?: string;
  /** Accessible Armenian alternative text. */
  alt: string;
  /** Natural intrinsic pixel dimensions of the original photograph. */
  width: number;
  height: number;
  /** Human-readable Armenian label used in captions and the setup drawer. */
  roleLabel: string;
}

export interface GalleryPlate {
  id: string;
  indexLabel: string;
  assetKey: Exclude<ImageAssetKey, 'emblem'>;
  section: GallerySectionId;
  categories: GalleryCategoryId[];
  /** Included in the initial curated asymmetric showcase under "All". */
  featuredInInitial: boolean;
  sectionLabel: string;
  caption: string;
  /** CSS aspect ratio class matching the photo's natural proportions. */
  aspectClass: string;
  /** Optional object-position tweak (keeps focal subject centered). */
  objectPositionClass?: string;
}

export const IMAGE_MANIFEST: Record<ImageAssetKey, ImageManifestEntry> = {
  hall: {
    key: 'hall',
    originalFilename: '01-Hall.jpg',
    acceptedMimeTypes: ['image/jpeg', 'image/jpg'],
    bundledSrc: '/assets/aistudio/01-Hall_bd1e7257.jpg',
    webpSrcSet:
      '/assets/aistudio/optimized/hall-640.webp 640w, /assets/aistudio/optimized/hall-1200.webp 1200w',
    alt: 'Astafyan Hall հանդիսությունների սրահի ընդհանուր տեսքը՝ բյուրեղյա ջահով, կամարաձև պատուհաններով, մարմարե հատակով և սպիտակ ծաղկային ձևավորմամբ։',
    width: 1600,
    height: 1200,
    roleLabel: 'Սրահի ընդհանուր տեսք',
  },
  emblem: {
    key: 'emblem',
    originalFilename: '02-Emblem.jpg',
    acceptedMimeTypes: ['image/jpeg', 'image/jpg'],
    bundledSrc: '/assets/aistudio/02-Emblem_76e3a72c.jpg',
    alt: 'Astafyan Hall & Tavern պաշտոնական զինանշանը՝ մուգ շագանակագույն ֆոնի վրա ոսկեգույն թագով և երկու առյուծով։',
    width: 150,
    height: 150,
    roleLabel: 'Պաշտոնական տարբերանշան (էմբլեմ)',
  },
  florals: {
    key: 'florals',
    originalFilename: '03-Florals.webp',
    acceptedMimeTypes: ['image/webp'],
    bundledSrc: '/assets/aistudio/03-Florals_5f566e14.webp',
    webpSrcSet:
      '/assets/aistudio/optimized/florals-640.webp 640w, /assets/aistudio/optimized/florals-1200.webp 1200w',
    alt: 'Astafyan Hall սրահի ծաղկային ձևավորումը՝ ոսկեգույն կամարաձև հենակներով, սպիտակ ծաղկաշղթաներով և պարահրապարակի տեսարանով։',
    width: 1440,
    height: 1080,
    roleLabel: 'Ծաղկային կամարներով դիտանկյուն',
  },
  tables: {
    key: 'tables',
    originalFilename: '04-Tables.webp',
    acceptedMimeTypes: ['image/webp'],
    bundledSrc: '/assets/aistudio/04-Tables_05c2318d.webp',
    webpSrcSet:
      '/assets/aistudio/optimized/tables-640.webp 640w, /assets/aistudio/optimized/tables-1200.webp 1200w',
    alt: 'Astafyan Hall հանդիսությունների սրահի սեղանների ձևավորումը՝ սպիտակ ու ոսկեգույն աթոռներով, բարձր ծաղկային կոմպոզիցիաներով և բյուրեղյա ջահերով։',
    width: 1440,
    height: 1080,
    roleLabel: 'Սեղանների ձևավորում',
  },
  stage: {
    key: 'stage',
    originalFilename: '05-Stage.webp',
    acceptedMimeTypes: ['image/webp'],
    bundledSrc: '/assets/aistudio/05-Stage_5c8f99d8.webp',
    webpSrcSet:
      '/assets/aistudio/optimized/stage-640.webp 640w, /assets/aistudio/optimized/stage-1200.webp 1200w',
    alt: 'Astafyan Hall սրահի բեմն ու պարահրապարակը՝ մեծ էկրանով, վարագուրապատ պատուհաններով, շրջանաձև առաստաղով և մարմարե հատակով։',
    width: 1440,
    height: 1080,
    roleLabel: 'Բեմ և պարահրապարակ',
  },
  arches: {
    key: 'arches',
    originalFilename: '06-Arches.webp',
    acceptedMimeTypes: ['image/webp'],
    bundledSrc: '/assets/aistudio/06-Arches_048fa422.webp',
    webpSrcSet:
      '/assets/aistudio/optimized/arches-640.webp 640w, /assets/aistudio/optimized/arches-1200.webp 1200w',
    alt: 'Սրահի ճարտարապետական դետալները՝ դեկորատիվ սյուներով կամարաձև պատուհաններ, բյուրեղյա ջահեր և լուսավորված մարմարե պարահրապարակ։',
    width: 1440,
    height: 1080,
    roleLabel: 'Ճարտարապետական դետալներ',
  },
  backdrop: {
    key: 'backdrop',
    originalFilename: '07-Backdrop.jpg',
    acceptedMimeTypes: ['image/jpeg', 'image/jpg'],
    bundledSrc: '/assets/aistudio/07-Backdrop_f3401684.jpg',
    webpSrcSet:
      '/assets/aistudio/optimized/backdrop-640.webp 640w, /assets/aistudio/optimized/backdrop-1200.webp 1200w',
    alt: 'Սպիտակ ծալքավոր և ծաղկային ձևավորմամբ լուսանկարչական գոտի՝ ոսկեգույն հենակներով և մոմերով։',
    width: 1600,
    height: 1200,
    roleLabel: 'Ծաղկային ձևավորում',
  },
  terrace: {
    key: 'terrace',
    originalFilename: '08-Terrace.webp',
    acceptedMimeTypes: ['image/webp'],
    bundledSrc: '/assets/aistudio/08-Terrace_473a7f3a.webp',
    webpSrcSet:
      '/assets/aistudio/optimized/terrace-640.webp 640w, /assets/aistudio/optimized/terrace-1200.webp 1200w',
    alt: 'Այգու միջավայրը տաղավարում՝ կանաչ ուռենիների ստվերի տակ քարե պատի դիմաց բացվող տեսարան և սպասքադրված սեղան հայկական հյուրասիրությամբ։',
    width: 1440,
    height: 960,
    roleLabel: 'Այգու միջավայր',
  },
  exterior: {
    key: 'exterior',
    originalFilename: '09-Exterior.jpg',
    acceptedMimeTypes: ['image/jpeg', 'image/jpg'],
    bundledSrc: '/assets/aistudio/09-Exterior_382c70ca.jpg',
    webpSrcSet:
      '/assets/aistudio/optimized/exterior-640.webp 480w, /assets/aistudio/optimized/exterior-720.webp 720w, /assets/aistudio/optimized/exterior-1200.webp 900w',
    fallbackSrc: '/assets/aistudio/optimized/exterior-900.jpg',
    alt: 'Astafyan Hall համալիրի լուսավորված ճակատային տեսքը երեկոյան՝ մուգ կապույտ երկնքի և լուսնի ֆոնի վրա։',
    width: 4284,
    height: 5712,
    roleLabel: 'Ճակատային տեսքը երեկոյան',
  },
};

export const IMAGE_MANIFEST_LIST: ImageManifestEntry[] = [
  IMAGE_MANIFEST.hall,
  IMAGE_MANIFEST.emblem,
  IMAGE_MANIFEST.florals,
  IMAGE_MANIFEST.tables,
  IMAGE_MANIFEST.stage,
  IMAGE_MANIFEST.arches,
  IMAGE_MANIFEST.backdrop,
  IMAGE_MANIFEST.terrace,
  IMAGE_MANIFEST.exterior,
];

export const HERO_SLIDES = [
  {
    id: 'slide-01',
    indexLabel: '01',
    assetKey: 'hall' as const,
    positionClass: 'hero-photo-hall',
  },
  {
    id: 'slide-02',
    indexLabel: '02',
    assetKey: 'florals' as const,
    positionClass: 'hero-photo-florals',
  },
];

/**
 * Curated architectural gallery plates ordered for the editorial showcase
 * and lightbox sequence. Hall photographs show distinct angles and details
 * of the event hall, never separate invented rooms.
 */
export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: 'plate-arches',
    indexLabel: '01',
    assetKey: 'arches',
    section: 'halls',
    categories: ['ballroom', 'stage'],
    featuredInInitial: true,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Ճարտարապետական դետալներ',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-backdrop',
    indexLabel: '02',
    assetKey: 'backdrop',
    section: 'halls',
    categories: ['decorations'],
    featuredInInitial: true,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Ծաղկային ձևավորում',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-stage',
    indexLabel: '03',
    assetKey: 'stage',
    section: 'halls',
    categories: ['ballroom', 'stage'],
    featuredInInitial: true,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Բեմ և պարահրապարակ',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-tables',
    indexLabel: '04',
    assetKey: 'tables',
    section: 'halls',
    categories: ['ballroom', 'tables'],
    featuredInInitial: true,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Սեղանների ձևավորում',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-terrace',
    indexLabel: '05',
    assetKey: 'terrace',
    section: 'pavilions',
    categories: ['pavilions', 'tables'],
    featuredInInitial: true,
    sectionLabel: 'Բացօթյա և փակ տաղավարներ',
    caption: 'Այգու միջավայր',
    aspectClass: 'aspect-[3/2]',
  },
  {
    id: 'plate-hall',
    indexLabel: '06',
    assetKey: 'hall',
    section: 'halls',
    categories: ['ballroom', 'stage'],
    featuredInInitial: false,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Սրահի ընդհանուր տեսք',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-florals',
    indexLabel: '07',
    assetKey: 'florals',
    section: 'halls',
    categories: ['decorations'],
    featuredInInitial: false,
    sectionLabel: 'Հանդիսությունների սրահներ',
    caption: 'Ծաղկային կամարներով դիտանկյուն',
    aspectClass: 'aspect-[4/3]',
  },
  {
    id: 'plate-exterior',
    indexLabel: '08',
    assetKey: 'exterior',
    section: 'pavilions',
    categories: ['pavilions'],
    featuredInInitial: false,
    sectionLabel: 'Բացօթյա և փակ տաղավարներ',
    caption: 'Ճակատային տեսքը երեկոյան',
    aspectClass: 'aspect-[3/4]',
    objectPositionClass: 'object-center',
  },
];

export const HALL_PLATES = GALLERY_PLATES.filter(
  (plate) => plate.section === 'halls',
);

export const PAVILION_PLATES = GALLERY_PLATES.filter(
  (plate) => plate.section === 'pavilions',
);
