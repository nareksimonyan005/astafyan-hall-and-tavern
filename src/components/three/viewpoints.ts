import { type ImageAssetKey } from '../../config/ImageManifest';

export type CameraModeId = 'isometric' | 'interior' | 'floorplan';

export type HotspotId =
  | 'stage'
  | 'dancefloor'
  | 'chandeliers'
  | 'tables'
  | 'florals';

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  minDistance: number;
  maxDistance: number;
  maxPolarAngle: number;
  showCeiling: boolean;
  showFullCeiling: boolean;
  showChandelier: boolean;
  showSouthCurtains: boolean;
}

export interface HotspotDefinition {
  id: HotspotId;
  anchor3D: [number, number, number];
  camera: CameraPreset;
  photoAssetKey: Exclude<ImageAssetKey, 'emblem'>;
  galleryPlateId: string;
}

export const CAMERA_MODE_PRESETS: Record<CameraModeId, CameraPreset> = {
  isometric: {
    position: [22.0, 15.6, 25.5],
    target: [0.2, 1.4, -0.4],
    fov: 31,
    minDistance: 9.0,
    maxDistance: 46.0,
    maxPolarAngle: Math.PI / 2 - 0.06,
    showCeiling: true,
    showFullCeiling: false, // Cutaway rim keeps full interior legible
    showChandelier: true,
    showSouthCurtains: false, // Front wall cutaway open
  },
  interior: {
    position: [9.8, 2.25, 7.8],
    target: [-6.4, 2.65, -2.0],
    fov: 52,
    minDistance: 2.0,
    maxDistance: 26.0,
    maxPolarAngle: Math.PI * 0.62, // Allows looking up at dark circular ceiling & chandelier
    showCeiling: true,
    showFullCeiling: true,
    showChandelier: true,
    showSouthCurtains: true,
  },
  floorplan: {
    position: [0.001, 32.5, 0.85],
    target: [0, 0, -0.1],
    fov: 38,
    minDistance: 12.0,
    maxDistance: 48.0,
    maxPolarAngle: Math.PI / 2 - 0.08,
    showCeiling: false, // Auto-hide ceiling geometry for unobstructed overhead layout
    showFullCeiling: false,
    showChandelier: false, // Auto-hide chandeliers & trusses
    showSouthCurtains: false,
  },
};

export const BALLROOM_HOTSPOTS: HotspotDefinition[] = [
  {
    id: 'stage',
    anchor3D: [-10.6, 2.2, 0.0],
    camera: {
      position: [4.2, 3.3, 5.2],
      target: [-10.8, 2.35, 0.0],
      fov: 42,
      minDistance: 5.5,
      maxDistance: 36.0,
      maxPolarAngle: Math.PI * 0.56,
      showCeiling: true,
      showFullCeiling: false,
      showChandelier: true,
      showSouthCurtains: false,
    },
    photoAssetKey: 'stage',
    galleryPlateId: 'plate-stage',
  },
  {
    id: 'dancefloor',
    anchor3D: [1.1, 0.35, 0.6],
    camera: {
      position: [13.0, 9.2, 13.8],
      target: [0.9, 0.4, 0.5],
      fov: 36,
      minDistance: 6.0,
      maxDistance: 42.0,
      maxPolarAngle: Math.PI / 2 - 0.06,
      showCeiling: true,
      showFullCeiling: false,
      showChandelier: true,
      showSouthCurtains: false,
    },
    photoAssetKey: 'hall',
    galleryPlateId: 'plate-hall',
  },
  {
    id: 'chandeliers',
    anchor3D: [0.4, 5.4, -0.4],
    camera: {
      position: [10.4, 3.6, 8.8],
      target: [0.2, 5.55, -0.4],
      fov: 46,
      minDistance: 5.0,
      maxDistance: 36.0,
      maxPolarAngle: Math.PI * 0.68,
      showCeiling: true,
      showFullCeiling: true,
      showChandelier: true,
      showSouthCurtains: true,
    },
    photoAssetKey: 'arches',
    galleryPlateId: 'plate-arches',
  },
  {
    id: 'tables',
    anchor3D: [-2.4, 1.35, -6.7],
    camera: {
      position: [3.8, 3.2, 1.8],
      target: [-2.6, 1.05, -6.4],
      fov: 40,
      minDistance: 4.5,
      maxDistance: 36.0,
      maxPolarAngle: Math.PI / 2 - 0.06,
      showCeiling: true,
      showFullCeiling: false,
      showChandelier: true,
      showSouthCurtains: false,
    },
    photoAssetKey: 'tables',
    galleryPlateId: 'plate-tables',
  },
  {
    id: 'florals',
    anchor3D: [11.6, 2.2, -2.2],
    camera: {
      position: [2.2, 2.8, 4.4],
      target: [11.6, 2.0, -2.2],
      fov: 42,
      minDistance: 4.5,
      maxDistance: 34.0,
      maxPolarAngle: Math.PI * 0.56,
      showCeiling: true,
      showFullCeiling: false,
      showChandelier: true,
      showSouthCurtains: false,
    },
    photoAssetKey: 'backdrop',
    galleryPlateId: 'plate-backdrop',
  },
];

export function getHotspotById(id: HotspotId): HotspotDefinition {
  return (
    BALLROOM_HOTSPOTS.find((item) => item.id === id) ?? BALLROOM_HOTSPOTS[0]
  );
}
