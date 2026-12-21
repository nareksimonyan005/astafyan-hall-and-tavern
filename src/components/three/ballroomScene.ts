import * as THREE from 'three';
import {
  createArchedWindowTexture,
  createColumnStoneTexture,
  createContactShadowTexture,
  createCurtainPleatTexture,
  createDarkCeilingTexture,
  createDarkMarbleTextureSet,
  createFabricWeaveTexture,
  createIvoryMarbleTextureSet,
  createPleatedDiscTexture,
  createSheerCurtainTexture,
  createStageScreenTexture,
  createTableLinenTexture,
  createVenetianPlasterTexture,
} from './textures';

export type LightingModeId = 'evening' | 'day';

export interface BallroomSceneState {
  showCeiling: boolean;
  showFullCeiling: boolean;
  showChandelier: boolean;
  showSouthCurtains: boolean;
}

export interface BallroomSceneHandle {
  scene: THREE.Scene;
  applyVisibilityState: (state: BallroomSceneState) => void;
  applyLightingBlend: (dayFactor: number) => void;
  dispose: () => void;
}

const ROOM_WIDTH = 26;
const ROOM_DEPTH = 20;
const WALL_HEIGHT = 6.9;
const WALL_THICKNESS = 0.5;
const HALF_W = ROOM_WIDTH / 2;
const HALF_D = ROOM_DEPTH / 2;

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

// Pre-allocated Evening / Day color palettes for zero-GC smooth transitions
const _eveBg = new THREE.Color('#211B20');
const _dayBg = new THREE.Color('#B9AEA0');
const _eveHemiSky = new THREE.Color('#A99FC0');
const _dayHemiSky = new THREE.Color('#E4E8F0');
const _eveHemiGround = new THREE.Color('#443429');
const _dayHemiGround = new THREE.Color('#6A5949');
const _eveKeyColor = new THREE.Color('#FFE0B0');
const _dayKeyColor = new THREE.Color('#F8F2E7');
const _eveRimColor = new THREE.Color('#A298BF');
const _dayRimColor = new THREE.Color('#C8D6E8');
const _eveChandelierColor = new THREE.Color('#F5C875');
const _dayChandelierColor = new THREE.Color('#FFE8BE');
const _eveVioletColor = new THREE.Color('#A262F0');
const _dayVioletColor = new THREE.Color('#9A7AC9');
const _eveCeilVioletColor = new THREE.Color('#A795C4');
const _dayCeilVioletColor = new THREE.Color('#C7BFD6');
const _eveWindowEmissive = new THREE.Color('#C8BED0');
const _dayWindowEmissive = new THREE.Color('#F5F1EA');
const _tmpBg = new THREE.Color();

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function trackDisposable<T extends { dispose: () => void }>(
  list: { dispose: () => void }[],
  item: T,
): T {
  list.push(item);
  return item;
}

function buildArchedBay(
  windowTex: THREE.Texture,
  trimMat: THREE.Material,
  frameMat: THREE.Material,
  disposables: { dispose: () => void }[],
  windowGlassMats: THREE.MeshStandardMaterial[],
  width = 2.15,
  rectHeight = 3.65,
): THREE.Group {
  const group = new THREE.Group();
  const radius = width / 2;

  const archShape = new THREE.Shape();
  archShape.moveTo(-radius, 0);
  archShape.lineTo(radius, 0);
  archShape.lineTo(radius, rectHeight);
  archShape.absarc(0, rectHeight, radius, 0, Math.PI, false);
  archShape.closePath();

  const glassGeo = trackDisposable(
    disposables,
    new THREE.ShapeGeometry(archShape, 24),
  );
  const posAttr = glassGeo.attributes.position;
  const uvArr = new Float32Array(posAttr.count * 2);
  const totalH = rectHeight + radius;
  for (let i = 0; i < posAttr.count; i++) {
    const px = posAttr.getX(i);
    const py = posAttr.getY(i);
    uvArr[i * 2] = (px + radius) / width;
    uvArr[i * 2 + 1] = py / totalH;
  }
  glassGeo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));

  const glassMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: windowTex,
      roughness: 0.22,
      metalness: 0.08,
      emissive: new THREE.Color('#C8BED0'),
      emissiveMap: windowTex,
      emissiveIntensity: 0.14,
      envMapIntensity: 0.55,
    }),
  );
  windowGlassMats.push(glassMat);

  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.position.z = 0.05;
  group.add(glass);

  const jambGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.11, rectHeight, 0.18),
  );
  const leftJamb = new THREE.Mesh(jambGeo, frameMat);
  leftJamb.position.set(-radius, rectHeight / 2, 0.09);
  const rightJamb = new THREE.Mesh(jambGeo, frameMat);
  rightJamb.position.set(radius, rectHeight / 2, 0.09);
  group.add(leftJamb, rightJamb);

  // Outer classical molded cream arch surround
  const archRimGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(radius + 0.08, 0.1, 10, 28, Math.PI),
  );
  const archRim = new THREE.Mesh(archRimGeo, trimMat);
  archRim.position.set(0, rectHeight, 0.12);
  group.add(archRim);

  // Inner dark wrought-iron arch edge
  const innerRimGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(radius - 0.01, 0.048, 8, 24, Math.PI),
  );
  const innerRim = new THREE.Mesh(innerRimGeo, frameMat);
  innerRim.position.set(0, rectHeight, 0.09);
  group.add(innerRim);

  // Molded sill ledge
  const sillGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(width + 0.36, 0.14, 0.24),
  );
  const sill = new THREE.Mesh(sillGeo, trimMat);
  sill.position.set(0, 0.07, 0.14);
  group.add(sill);

  return group;
}

function buildCrystalChandelier(
  scale: number,
  brassMat: THREE.Material,
  crystalMat: THREE.Material,
  glowMat: THREE.Material,
  collarMat: THREE.Material,
  disposables: { dispose: () => void }[],
): THREE.Group {
  const group = new THREE.Group();

  // Light-ivory circular recessed ceiling collar directly above chandelier
  const collarGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(2.75 * scale, 2.82 * scale, 0.18 * scale, 40),
  );
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.y = 0.34 * scale;
  group.add(collar);

  const tiers = [
    { radius: 2.38 * scale, height: -0.02 * scale, drops: 48, dropLen: 0.42 * scale },
    { radius: 1.88 * scale, height: -0.24 * scale, drops: 36, dropLen: 0.48 * scale },
    { radius: 1.38 * scale, height: -0.52 * scale, drops: 28, dropLen: 0.56 * scale },
    { radius: 0.88 * scale, height: -0.8 * scale, drops: 20, dropLen: 0.48 * scale },
  ];

  // Brass canopy crown plate with stepped bevel
  const canopyGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(2.52 * scale, 2.58 * scale, 0.12 * scale, 40),
  );
  const canopy = new THREE.Mesh(canopyGeo, brassMat);
  canopy.position.y = 0.18 * scale;
  group.add(canopy);

  // Slender antique brass suspension rods supporting the lower tiers
  const rodGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.014 * scale, 0.014 * scale, 0.72 * scale, 6),
  );
  const rodCount = 8;
  const rods = new THREE.InstancedMesh(rodGeo, brassMat, rodCount);
  for (let i = 0; i < rodCount; i++) {
    const a = (i / rodCount) * Math.PI * 2;
    _dummy.position.set(
      Math.cos(a) * 1.48 * scale,
      -0.16 * scale,
      Math.sin(a) * 1.48 * scale,
    );
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    rods.setMatrixAt(i, _dummy.matrix);
  }
  rods.instanceMatrix.needsUpdate = true;
  rods.computeBoundingSphere();
  group.add(rods);

  // Restrained warm amber inner diffuser glow core (avoids flat blown-out cylinder)
  const diffuserGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(1.98 * scale, 1.18 * scale, 0.38 * scale, 32),
  );
  const diffuser = new THREE.Mesh(diffuserGeo, glowMat);
  diffuser.position.y = -0.14 * scale;
  group.add(diffuser);

  let totalDrops = 0;
  for (const t of tiers) {
    const ringGeo = trackDisposable(
      disposables,
      new THREE.TorusGeometry(t.radius, 0.042 * scale, 10, 48),
    );
    const ring = new THREE.Mesh(ringGeo, brassMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = t.height;
    group.add(ring);
    totalDrops += t.drops;
  }

  // Delicate outer radial candle arms + warm pinpoint bulbs catching realistic sparkle
  const armCount = Math.round(16 * Math.min(1, scale + 0.25));
  const armGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.012 * scale, 0.015 * scale, 0.24 * scale, 6),
  );
  const bulbGeo = trackDisposable(
    disposables,
    new THREE.SphereGeometry(0.042 * scale, 8, 6),
  );
  const arms = new THREE.InstancedMesh(armGeo, brassMat, armCount);
  const bulbs = new THREE.InstancedMesh(bulbGeo, glowMat, armCount);
  for (let i = 0; i < armCount; i++) {
    const a = (i / armCount) * Math.PI * 2;
    const armR = 2.48 * scale;
    _dummy.position.set(Math.cos(a) * armR, 0.05 * scale, Math.sin(a) * armR);
    _dummy.rotation.set(0, -a, Math.PI / 2);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    arms.setMatrixAt(i, _dummy.matrix);

    const bulbR = 2.58 * scale;
    _dummy.position.set(Math.cos(a) * bulbR, 0.1 * scale, Math.sin(a) * bulbR);
    _dummy.rotation.set(0, 0, 0);
    _dummy.updateMatrix();
    bulbs.setMatrixAt(i, _dummy.matrix);
  }
  arms.instanceMatrix.needsUpdate = true;
  arms.computeBoundingSphere();
  bulbs.instanceMatrix.needsUpdate = true;
  bulbs.computeBoundingSphere();
  group.add(arms, bulbs);

  // Instanced multi-height faceted crystal bead curtains (3 vertical tiers per drop)
  const prismGeo = trackDisposable(
    disposables,
    new THREE.OctahedronGeometry(0.048 * scale, 0),
  );
  const prisms = new THREE.InstancedMesh(prismGeo, crystalMat, totalDrops * 3);
  let idx = 0;
  for (let ti = 0; ti < tiers.length; ti++) {
    const t = tiers[ti];
    for (let i = 0; i < t.drops; i++) {
      const angle = (i / t.drops) * Math.PI * 2 + ti * 0.09;
      const x = Math.cos(angle) * t.radius;
      const z = Math.sin(angle) * t.radius;
      const wave = 1 + Math.sin(i * 1.45 + ti) * 0.14;

      // Upper crystal bead
      _dummy.position.set(x, t.height - t.dropLen * 0.22 * wave, z);
      _dummy.rotation.set(0, angle, 0);
      _dummy.scale.set(0.72, 1.45, 0.72);
      _dummy.updateMatrix();
      prisms.setMatrixAt(idx++, _dummy.matrix);

      // Middle cascading drop
      _dummy.position.set(x * 0.97, t.height - t.dropLen * 0.62 * wave, z * 0.97);
      _dummy.rotation.set(0, angle + 0.5, 0);
      _dummy.scale.set(0.65, 1.9, 0.65);
      _dummy.updateMatrix();
      prisms.setMatrixAt(idx++, _dummy.matrix);

      // Lower slender faceted icicle drop
      _dummy.position.set(x * 0.94, t.height - t.dropLen * 1.04 * wave, z * 0.94);
      _dummy.rotation.set(0, angle + 1.0, 0);
      _dummy.scale.set(0.55, 2.55, 0.55);
      _dummy.updateMatrix();
      prisms.setMatrixAt(idx++, _dummy.matrix);
    }
  }
  prisms.instanceMatrix.needsUpdate = true;
  prisms.computeBoundingSphere();
  group.add(prisms);

  // Multi-stepped crystal basket bottom finial
  const basketRingGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(0.42 * scale, 0.025 * scale, 8, 28),
  );
  const basketRing = new THREE.Mesh(basketRingGeo, brassMat);
  basketRing.rotation.x = Math.PI / 2;
  basketRing.position.y = -1.16 * scale;
  group.add(basketRing);

  const finialGeo = trackDisposable(
    disposables,
    new THREE.OctahedronGeometry(0.22 * scale, 0),
  );
  const finial = new THREE.Mesh(finialGeo, crystalMat);
  finial.scale.set(0.95, 1.95, 0.95);
  finial.position.y = -1.36 * scale;
  group.add(finial);

  return group;
}

export function buildBallroomScene(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): BallroomSceneHandle {
  const disposables: { dispose: () => void }[] = [];
  const scene = new THREE.Scene();

  // Default Evening backdrop — warm espresso-charcoal framing the illuminated hall
  const studioColor = new THREE.Color('#211B20');
  scene.background = studioColor;
  scene.fog = new THREE.Fog('#211B20', 48, 96);
  scene.environmentIntensity = 0.34;

  const windowGlassMats: THREE.MeshStandardMaterial[] = [];

  // Procedural PBR texture sets
  const plasterTex = trackDisposable(
    disposables,
    createVenetianPlasterTexture(maxAnisotropy),
  );
  const columnStoneTex = trackDisposable(
    disposables,
    createColumnStoneTexture(maxAnisotropy),
  );
  const fabricWeaveTex = trackDisposable(
    disposables,
    createFabricWeaveTexture(maxAnisotropy),
  );
  const curtainPleatTex = trackDisposable(
    disposables,
    createCurtainPleatTexture(maxAnisotropy),
  );
  const ivoryMarbleSet = createIvoryMarbleTextureSet(maxAnisotropy);
  trackDisposable(disposables, ivoryMarbleSet.map);
  trackDisposable(disposables, ivoryMarbleSet.roughnessMap);

  const darkMarbleSet = createDarkMarbleTextureSet(maxAnisotropy);
  trackDisposable(disposables, darkMarbleSet.map);
  trackDisposable(disposables, darkMarbleSet.roughnessMap);

  const darkCeilingTex = trackDisposable(
    disposables,
    createDarkCeilingTexture(maxAnisotropy),
  );
  const sheerCurtainTex = trackDisposable(
    disposables,
    createSheerCurtainTexture(maxAnisotropy),
  );
  const pleatedTex = trackDisposable(
    disposables,
    createPleatedDiscTexture(maxAnisotropy),
  );
  const windowTex = trackDisposable(
    disposables,
    createArchedWindowTexture(maxAnisotropy),
  );
  const stageScreenTex = trackDisposable(
    disposables,
    createStageScreenTexture(maxAnisotropy),
  );
  const tableLinenTex = trackDisposable(
    disposables,
    createTableLinenTexture(maxAnisotropy),
  );
  const contactShadowTex = trackDisposable(
    disposables,
    createContactShadowTexture(),
  );

  // Authentic Astafyan Hall PBR materials (calibrated envMapIntensity avoids white clay washout)
  const wallPlasterMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: plasterTex,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.22,
    }),
  );
  const columnStoneMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: columnStoneTex,
      roughness: 0.68,
      metalness: 0.03,
      envMapIntensity: 0.26,
    }),
  );
  const outerShellMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#3D322A',
      roughness: 0.9,
      metalness: 0.02,
      envMapIntensity: 0.14,
    }),
  );
  const trimMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#E8DFD0',
      roughness: 0.66,
      metalness: 0.03,
      envMapIntensity: 0.24,
    }),
  );
  const ceilingDomeMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#E3DCE8',
      roughness: 0.74,
      metalness: 0.03,
      emissive: new THREE.Color('#A795C4'),
      emissiveIntensity: 0.34,
      envMapIntensity: 0.2,
    }),
  );
  const darkCeilingMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: darkCeilingTex,
      roughness: 0.92,
      metalness: 0.03,
      emissive: new THREE.Color('#181116'),
      emissiveMap: darkCeilingTex,
      emissiveIntensity: 0.12,
      envMapIntensity: 0.14,
    }),
  );
  const espressoPlinthMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#1E140D',
      roughness: 0.66,
      metalness: 0.08,
      envMapIntensity: 0.22,
    }),
  );
  const floorMarbleMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: ivoryMarbleSet.map,
      roughnessMap: ivoryMarbleSet.roughnessMap,
      roughness: 0.94,
      metalness: 0.05,
      envMapIntensity: 0.52,
    }),
  );
  const darkMarbleMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: darkMarbleSet.map,
      roughnessMap: darkMarbleSet.roughnessMap,
      roughness: 0.82,
      metalness: 0.16,
      envMapIntensity: 1.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    }),
  );
  const goldMat = trackDisposable(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: '#C3A064',
      roughness: 0.28,
      metalness: 0.9,
      anisotropy: 0.6,
      clearcoat: 0.3,
      envMapIntensity: 1.25,
    }),
  );
  const silverMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#D8DCE2',
      roughness: 0.18,
      metalness: 0.94,
      envMapIntensity: 1.3,
    }),
  );
  const brassDarkMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#8C6B3B',
      roughness: 0.36,
      metalness: 0.84,
      envMapIntensity: 1.0,
    }),
  );
  const trussMetalMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#8C919A',
      roughness: 0.34,
      metalness: 0.86,
      envMapIntensity: 1.05,
    }),
  );
  const fixtureMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#1C1A20',
      roughness: 0.46,
      metalness: 0.46,
      envMapIntensity: 0.45,
    }),
  );
  const lensVioletMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#C59EFF',
      emissive: new THREE.Color('#9F52FF'),
      emissiveIntensity: 1.85,
      roughness: 0.18,
      envMapIntensity: 0.4,
    }),
  );
  const linenMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: tableLinenTex,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.18,
    }),
  );
  const chairFabricMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: fabricWeaveTex,
      roughness: 0.86,
      metalness: 0.0,
      envMapIntensity: 0.2,
    }),
  );
  const windowFrameMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#2B241E',
      roughness: 0.54,
      metalness: 0.3,
      envMapIntensity: 0.35,
    }),
  );
  const curtainVelvetMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: curtainPleatTex,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.14,
    }),
  );
  const sheerCurtainMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: sheerCurtainTex,
      roughness: 0.88,
      metalness: 0.0,
      emissive: new THREE.Color('#D5CEC4'),
      emissiveIntensity: 0.04,
      envMapIntensity: 0.18,
      side: THREE.DoubleSide,
    }),
  );
  const stageFloorMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#241E1D',
      roughness: 0.44,
      metalness: 0.08,
      envMapIntensity: 0.28,
    }),
  );
  const floralMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF', // Multiplied by ivory, cream & soft blush pink tints
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.18,
    }),
  );
  const foliageMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF', // Multiplied by muted natural olive/sage green tints
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.16,
      side: THREE.DoubleSide,
    }),
  );
  const stemMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#4F5D46',
      roughness: 0.86,
      metalness: 0.02,
      envMapIntensity: 0.14,
    }),
  );
  const pleatedMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: pleatedTex,
      roughness: 0.88,
      metalness: 0.0,
      envMapIntensity: 0.2,
      side: THREE.DoubleSide,
    }),
  );
  const chandelierGlowMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFE5B0',
      emissive: new THREE.Color('#F5C875'),
      emissiveIntensity: 1.65,
      roughness: 0.22,
      metalness: 0.08,
      envMapIntensity: 0.6,
    }),
  );
  const crystalMat = trackDisposable(
    disposables,
    new THREE.MeshPhysicalMaterial({
      color: '#FFF4DC',
      emissive: new THREE.Color('#F5C875'),
      emissiveIntensity: 0.56,
      roughness: 0.06,
      metalness: 0.28,
      clearcoat: 1.0,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: isSoftwareGl ? 0.84 : 0.88,
    }),
  );
  const puckGlowMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      emissive: new THREE.Color('#FFF0D4'),
      emissiveIntensity: 1.85,
      roughness: 0.14,
      envMapIntensity: 0.3,
    }),
  );
  const coveGlowMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFE5B2',
      emissive: new THREE.Color('#E8BA6B'),
      emissiveIntensity: 0.92,
      roughness: 0.32,
      envMapIntensity: 0.3,
    }),
  );
  const contactShadowMat = trackDisposable(
    disposables,
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.78,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  );

  // Subtle studio ground contact shadow plane
  const studioShadowGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(120, 120),
  );
  const studioShadowMat = trackDisposable(
    disposables,
    new THREE.ShadowMaterial({ opacity: 0.24 }),
  );
  const studioShadowPlane = new THREE.Mesh(studioShadowGeo, studioShadowMat);
  studioShadowPlane.rotation.x = -Math.PI / 2;
  studioShadowPlane.position.y = -0.7;
  studioShadowPlane.receiveShadow = true;
  scene.add(studioShadowPlane);

  // ---------------------------------------------------------------------------
  // 1. ARCHITECTURAL BASE PLINTH & POLISHED MARBLE FLOORING
  // ---------------------------------------------------------------------------
  const plinthGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + 1.4, 0.62, ROOM_DEPTH + 1.4),
  );
  const plinth = new THREE.Mesh(plinthGeo, espressoPlinthMat);
  plinth.position.y = -0.39;
  plinth.receiveShadow = true;
  plinth.castShadow = !isSoftwareGl;
  scene.add(plinth);

  const plinthRimGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + 1.48, 0.06, ROOM_DEPTH + 1.48),
  );
  const plinthRim = new THREE.Mesh(plinthRimGeo, goldMat);
  plinthRim.position.y = -0.07;
  scene.add(plinthRim);

  const floorGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH, 0.08, ROOM_DEPTH),
  );
  const floor = new THREE.Mesh(floorGeo, floorMarbleMat);
  floor.position.y = -0.04;
  floor.receiveShadow = true;
  scene.add(floor);

  // Dark veined marble rectangular dance floor feature inlay
  const danceW = 8.4;
  const danceD = 4.6;
  const danceCenterX = 1.1;
  const danceCenterZ = 0.6;

  const danceBorderGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(danceW + 0.16, 0.018, danceD + 0.16),
  );
  const danceBorder = new THREE.Mesh(danceBorderGeo, brassDarkMat);
  danceBorder.position.set(danceCenterX, 0.008, danceCenterZ);
  danceBorder.receiveShadow = true;
  scene.add(danceBorder);

  const danceGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(danceW, 0.022, danceD),
  );
  const danceFloor = new THREE.Mesh(danceGeo, darkMarbleMat);
  danceFloor.position.set(danceCenterX, 0.014, danceCenterZ);
  danceFloor.receiveShadow = true;
  scene.add(danceFloor);

  // Rich violet/magenta spotlight wash echoing the real Astafyan Hall dance floor
  const washCanvas = document.createElement('canvas');
  washCanvas.width = 256;
  washCanvas.height = 256;
  const wCtx = washCanvas.getContext('2d');
  if (wCtx) {
    const grad = wCtx.createRadialGradient(128, 128, 6, 128, 128, 124);
    grad.addColorStop(0, 'rgba(176, 98, 255, 0.56)');
    grad.addColorStop(0.45, 'rgba(138, 72, 232, 0.24)');
    grad.addColorStop(1, 'rgba(128, 64, 224, 0)');
    wCtx.fillStyle = grad;
    wCtx.fillRect(0, 0, 256, 256);
  }
  const washTex = trackDisposable(disposables, new THREE.CanvasTexture(washCanvas));
  washTex.colorSpace = THREE.SRGBColorSpace;
  const washMat = trackDisposable(
    disposables,
    new THREE.MeshBasicMaterial({
      map: washTex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  const washGeo = trackDisposable(disposables, new THREE.PlaneGeometry(8.2, 5.6));
  const washMesh = new THREE.Mesh(washGeo, washMat);
  washMesh.rotation.x = -Math.PI / 2;
  washMesh.position.set(danceCenterX - 1.4, 0.032, danceCenterZ - 0.15);
  scene.add(washMesh);

  // ---------------------------------------------------------------------------
  // 2. CLASSICAL WALLS, ARCHED WINDOWS, PILASTERS & CURTAINS
  // ---------------------------------------------------------------------------
  const northWallGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + WALL_THICKNESS * 2, WALL_HEIGHT, WALL_THICKNESS),
  );
  const northWall = new THREE.Mesh(northWallGeo, [
    outerShellMat,
    outerShellMat,
    trimMat,
    outerShellMat,
    wallPlasterMat,
    outerShellMat,
  ]);
  northWall.position.set(0, WALL_HEIGHT / 2, -HALF_D - WALL_THICKNESS / 2);
  northWall.castShadow = !isSoftwareGl;
  northWall.receiveShadow = true;
  scene.add(northWall);

  // Stepped classical crown molding along North wall
  const northCorniceGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + 1.0, 0.44, 0.88),
  );
  const northCornice = new THREE.Mesh(northCorniceGeo, trimMat);
  northCornice.position.set(0, WALL_HEIGHT - 0.08, -HALF_D - 0.08);
  scene.add(northCornice);

  const northBaseGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH, 0.34, 0.2),
  );
  const northBase = new THREE.Mesh(northBaseGeo, trimMat);
  northBase.position.set(0, 0.17, -HALF_D + 0.1);
  scene.add(northBase);

  // 7 Arched Windows & fluted pilasters with warm cove strips along North wall
  const northBayCount = 7;
  const northSpacing = 3.45;
  const startX = -((northBayCount - 1) * northSpacing) / 2;

  const pilasterShaftGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.46, WALL_HEIGHT - 0.65, 0.22),
  );
  const pilasterCapGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.66, 0.26, 0.3),
  );
  const pilasterBaseGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.6, 0.4, 0.28),
  );
  const coveStripGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.05, WALL_HEIGHT - 1.1, 0.04),
  );

  for (let i = 0; i < northBayCount; i++) {
    const bx = startX + i * northSpacing;
    const bay = buildArchedBay(
      windowTex,
      trimMat,
      windowFrameMat,
      disposables,
      windowGlassMats,
    );
    bay.position.set(bx, 0.36, -HALF_D);
    scene.add(bay);
  }

  for (let i = 0; i <= northBayCount; i++) {
    const px = startX - northSpacing / 2 + i * northSpacing;
    if (Math.abs(px) > HALF_W - 0.2) continue;

    const shaft = new THREE.Mesh(pilasterShaftGeo, columnStoneMat);
    shaft.position.set(px, WALL_HEIGHT / 2 - 0.12, -HALF_D + 0.11);
    shaft.castShadow = !isSoftwareGl;
    shaft.receiveShadow = true;
    scene.add(shaft);

    const cap = new THREE.Mesh(pilasterCapGeo, trimMat);
    cap.position.set(px, WALL_HEIGHT - 0.36, -HALF_D + 0.14);
    scene.add(cap);

    const base = new THREE.Mesh(pilasterBaseGeo, trimMat);
    base.position.set(px, 0.2, -HALF_D + 0.13);
    scene.add(base);

    // Subtle warm vertical architectural uplight beside pilasters
    const coveL = new THREE.Mesh(coveStripGeo, coveGlowMat);
    coveL.position.set(px - 0.27, WALL_HEIGHT / 2 - 0.12, -HALF_D + 0.05);
    scene.add(coveL);
  }

  // West wall (stage wall)
  const westWallGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(WALL_THICKNESS, WALL_HEIGHT, ROOM_DEPTH),
  );
  const westWall = new THREE.Mesh(westWallGeo, [
    wallPlasterMat,
    outerShellMat,
    trimMat,
    outerShellMat,
    outerShellMat,
    outerShellMat,
  ]);
  westWall.position.set(-HALF_W - WALL_THICKNESS / 2, WALL_HEIGHT / 2, 0);
  westWall.castShadow = !isSoftwareGl;
  westWall.receiveShadow = true;
  scene.add(westWall);

  const westCorniceGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.88, 0.44, ROOM_DEPTH + 0.5),
  );
  const westCornice = new THREE.Mesh(westCorniceGeo, trimMat);
  westCornice.position.set(-HALF_W - 0.08, WALL_HEIGHT - 0.08, 0);
  scene.add(westCornice);

  // Decorative diamond lattice mirror panels flanking stage on West wall
  const panelFrameGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.14, 5.2, 3.1),
  );
  const latticeBarGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.08, 2.5, 0.09),
  );
  for (const sideZ of [-6.7, 6.7]) {
    const panel = new THREE.Mesh(panelFrameGeo, trimMat);
    panel.position.set(-HALF_W + 0.08, 3.0, sideZ);
    scene.add(panel);

    for (let k = -1; k <= 1; k++) {
      const b1 = new THREE.Mesh(latticeBarGeo, goldMat);
      b1.position.set(-HALF_W + 0.18, 3.0 + k * 1.18, sideZ);
      b1.rotation.x = Math.PI / 4;
      const b2 = new THREE.Mesh(latticeBarGeo, goldMat);
      b2.position.set(-HALF_W + 0.18, 3.0 + k * 1.18, sideZ);
      b2.rotation.x = -Math.PI / 4;
      scene.add(b1, b2);
    }
  }

  // East wall cutaway — full-height behind floral backdrop, stepping down toward front
  const eastBackDepth = 11.4;
  const eastWallGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(WALL_THICKNESS, WALL_HEIGHT, eastBackDepth),
  );
  const eastWall = new THREE.Mesh(eastWallGeo, [
    outerShellMat,
    wallPlasterMat,
    trimMat,
    outerShellMat,
    outerShellMat,
    outerShellMat,
  ]);
  eastWall.position.set(
    HALF_W + WALL_THICKNESS / 2,
    WALL_HEIGHT / 2,
    -HALF_D + eastBackDepth / 2,
  );
  eastWall.castShadow = !isSoftwareGl;
  eastWall.receiveShadow = true;
  scene.add(eastWall);

  const eastCorniceGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.88, 0.44, eastBackDepth + 0.25),
  );
  const eastCornice = new THREE.Mesh(eastCorniceGeo, trimMat);
  eastCornice.position.set(
    HALF_W + 0.08,
    WALL_HEIGHT - 0.08,
    -HALF_D + eastBackDepth / 2,
  );
  scene.add(eastCornice);

  for (const wz of [-7.8, -4.3, -0.8]) {
    const bay = buildArchedBay(
      windowTex,
      trimMat,
      windowFrameMat,
      disposables,
      windowGlassMats,
    );
    bay.rotation.y = -Math.PI / 2;
    bay.position.set(HALF_W, 0.36, wz);
    scene.add(bay);
  }

  const eastLowDepth = ROOM_DEPTH - eastBackDepth;
  const eastLowGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(WALL_THICKNESS, 0.72, eastLowDepth),
  );
  const eastLow = new THREE.Mesh(eastLowGeo, outerShellMat);
  eastLow.position.set(
    HALF_W + WALL_THICKNESS / 2,
    0.36,
    HALF_D - eastLowDepth / 2,
  );
  scene.add(eastLow);

  // Clean South cutaway sill curb (always visible)
  const southCurbGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + WALL_THICKNESS * 2, 0.26, 0.36),
  );
  const southCurb = new THREE.Mesh(southCurbGeo, espressoPlinthMat);
  southCurb.position.set(0, 0.13, HALF_D + 0.18);
  scene.add(southCurb);

  // South Curtain Wall Group (visible in Interior mode & Chandelier closeup, cutaway in Isometric/Floorplan)
  const southCurtainGroup = new THREE.Group();
  const southBackWallGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH, WALL_HEIGHT, WALL_THICKNESS),
  );
  const southBackWall = new THREE.Mesh(southBackWallGeo, wallPlasterMat);
  southBackWall.position.set(0, WALL_HEIGHT / 2, HALF_D + WALL_THICKNESS / 2);
  southCurtainGroup.add(southBackWall);

  // Floor-to-ceiling sheer white drapery panels flanked by taupe-grey velvet curtains (03-Florals / 05-Stage)
  const sheerPanelGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(5.8, WALL_HEIGHT - 0.35),
  );
  const velvetDrapeGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.9, WALL_HEIGHT - 0.2, 0.24),
  );
  for (const sx of [-7.2, 0.0, 7.2]) {
    const sheer = new THREE.Mesh(sheerPanelGeo, sheerCurtainMat);
    sheer.position.set(sx, (WALL_HEIGHT - 0.35) / 2, HALF_D - 0.08);
    sheer.rotation.y = Math.PI;
    southCurtainGroup.add(sheer);

    for (const dx of [-3.1, 3.1]) {
      const drape = new THREE.Mesh(velvetDrapeGeo, curtainVelvetMat);
      drape.position.set(sx + dx, (WALL_HEIGHT - 0.2) / 2, HALF_D - 0.12);
      southCurtainGroup.add(drape);
    }
  }
  const southCornice = new THREE.Mesh(northCorniceGeo, trimMat);
  southCornice.position.set(0, WALL_HEIGHT - 0.08, HALF_D + 0.08);
  southCurtainGroup.add(southCornice);

  // East front wall closure for immersive interior mode
  const eastFrontGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(WALL_THICKNESS, WALL_HEIGHT, eastLowDepth),
  );
  const eastFront = new THREE.Mesh(eastFrontGeo, wallPlasterMat);
  eastFront.position.set(
    HALF_W + WALL_THICKNESS / 2,
    WALL_HEIGHT / 2,
    HALF_D - eastLowDepth / 2,
  );
  southCurtainGroup.add(eastFront);

  scene.add(southCurtainGroup);

  // ---------------------------------------------------------------------------
  // 3. RAISED STAGE WITH DARK CURTAINS, LED SCREEN & SPEAKERS
  // ---------------------------------------------------------------------------
  const stageGroup = new THREE.Group();
  const stageW = 3.8;
  const stageD = 8.4;
  const stageH = 0.64;

  const stageDeckGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(stageW, stageH, stageD),
  );
  const stageDeck = new THREE.Mesh(stageDeckGeo, stageFloorMat);
  stageDeck.position.set(-HALF_W + stageW / 2, stageH / 2, 0);
  stageDeck.receiveShadow = true;
  stageDeck.castShadow = !isSoftwareGl;
  stageGroup.add(stageDeck);

  const nosingGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.08, 0.08, stageD),
  );
  const nosing = new THREE.Mesh(nosingGeo, goldMat);
  nosing.position.set(-HALF_W + stageW + 0.01, stageH - 0.04, 0);
  stageGroup.add(nosing);

  const stepGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.62, 0.3, 3.6),
  );
  const step = new THREE.Mesh(stepGeo, stageFloorMat);
  step.position.set(-HALF_W + stageW + 0.31, 0.15, 0);
  step.receiveShadow = true;
  stageGroup.add(step);

  const curtainCount = 16;
  const curtainSpan = stageD - 0.6;
  const pleatGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.28, 0.3, WALL_HEIGHT - stageH - 0.25, 10),
  );
  const curtains = new THREE.InstancedMesh(
    pleatGeo,
    curtainVelvetMat,
    curtainCount,
  );
  for (let i = 0; i < curtainCount; i++) {
    const z = -curtainSpan / 2 + (i / (curtainCount - 1)) * curtainSpan;
    _dummy.position.set(
      -HALF_W + 0.34,
      stageH + (WALL_HEIGHT - stageH - 0.25) / 2,
      z,
    );
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(0.75, 1, 1);
    _dummy.updateMatrix();
    curtains.setMatrixAt(i, _dummy.matrix);
  }
  curtains.instanceMatrix.needsUpdate = true;
  curtains.computeBoundingSphere();
  curtains.receiveShadow = true;
  stageGroup.add(curtains);

  const screenFrameGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.18, 2.38, 4.2),
  );
  const screenFrame = new THREE.Mesh(screenFrameGeo, fixtureMat);
  screenFrame.position.set(-HALF_W + 0.66, stageH + 2.68, 0);
  stageGroup.add(screenFrame);

  const screenGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(3.96, 2.18),
  );
  const screenMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      map: stageScreenTex,
      emissiveMap: stageScreenTex,
      emissive: new THREE.Color('#FFFFFF'),
      emissiveIntensity: 0.62,
      roughness: 0.28,
      metalness: 0.1,
    }),
  );
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.rotation.y = Math.PI / 2;
  screenMesh.position.set(-HALF_W + 0.76, stageH + 2.68, 0);
  stageGroup.add(screenMesh);

  const speakerGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.55, 1.15, 0.58),
  );
  const speakerStandGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.04, 0.04, 0.9, 10),
  );
  for (const sz of [-2.85, 2.85]) {
    const spkLow = new THREE.Mesh(speakerGeo, fixtureMat);
    spkLow.position.set(-HALF_W + 2.1, stageH + 0.575, sz);
    spkLow.castShadow = !isSoftwareGl;
    stageGroup.add(spkLow);

    const pole = new THREE.Mesh(speakerStandGeo, trussMetalMat);
    pole.position.set(-HALF_W + 2.1, stageH + 1.55, sz);
    stageGroup.add(pole);

    const spkTop = new THREE.Mesh(speakerGeo, fixtureMat);
    spkTop.scale.set(0.82, 0.68, 0.82);
    spkTop.position.set(-HALF_W + 2.1, stageH + 2.12, sz);
    spkTop.castShadow = !isSoftwareGl;
    stageGroup.add(spkTop);
  }

  const djGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.85, 0.95, 1.85),
  );
  const djDesk = new THREE.Mesh(djGeo, fixtureMat);
  djDesk.position.set(-HALF_W + 2.1, stageH + 0.475, 0);
  stageGroup.add(djDesk);

  scene.add(stageGroup);

  // ---------------------------------------------------------------------------
  // 4. FLORAL CEREMONIAL BACKDROP (East Wall — matching 07-Backdrop.jpg)
  // ---------------------------------------------------------------------------
  const backdropGroup = new THREE.Group();
  const bdX = HALF_W - 1.15;
  const bdCenterZ = -2.2;

  const discs = [
    { z: bdCenterZ - 3.35, y: 1.88, r: 0.94, offset: -0.1 },
    { z: bdCenterZ - 1.75, y: 2.42, r: 1.3, offset: 0.05 },
    { z: bdCenterZ + 0.25, y: 2.78, r: 1.56, offset: -0.04 },
    { z: bdCenterZ + 2.15, y: 2.18, r: 1.2, offset: 0.06 },
  ];
  for (const d of discs) {
    const discGeo = trackDisposable(
      disposables,
      new THREE.CylinderGeometry(d.r, d.r, 0.09, 44),
    );
    const disc = new THREE.Mesh(discGeo, pleatedMat);
    disc.rotation.z = Math.PI / 2;
    disc.position.set(bdX + d.offset, d.y, d.z);
    disc.castShadow = !isSoftwareGl;
    disc.receiveShadow = true;
    backdropGroup.add(disc);
  }

  const spiralPositions = [
    { x: bdX - 0.62, z: bdCenterZ - 3.85 },
    { x: bdX - 0.52, z: bdCenterZ + 3.2 },
  ];
  for (const sp of spiralPositions) {
    for (let strand = 0; strand < 2; strand++) {
      const pts: THREE.Vector3[] = [];
      for (let stepIdx = 0; stepIdx <= 20; stepIdx++) {
        const t = stepIdx / 20;
        const angle = t * Math.PI * 2.25 + strand * Math.PI;
        const radius = 0.24 * (1 - t * 0.25);
        pts.push(
          new THREE.Vector3(
            sp.x + Math.cos(angle) * radius,
            t * 3.7,
            sp.z + Math.sin(angle) * radius,
          ),
        );
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const tubeGeo = trackDisposable(
        disposables,
        new THREE.TubeGeometry(curve, 32, 0.03, 6, false),
      );
      const tube = new THREE.Mesh(tubeGeo, goldMat);
      tube.castShadow = !isSoftwareGl;
      backdropGroup.add(tube);
    }
    const baseGeo = trackDisposable(
      disposables,
      new THREE.BoxGeometry(0.7, 0.05, 0.7),
    );
    const base = new THREE.Mesh(baseGeo, goldMat);
    base.position.set(sp.x, 0.025, sp.z);
    backdropGroup.add(base);
  }

  const sidePlinthGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.46, 0.43, 0.94, 20),
  );
  for (const pz of [bdCenterZ - 0.65, bdCenterZ + 0.72]) {
    const pMesh = new THREE.Mesh(sidePlinthGeo, goldMat);
    pMesh.position.set(bdX - 1.38, 0.47, pz);
    pMesh.castShadow = !isSoftwareGl;
    backdropGroup.add(pMesh);
  }

  const candleGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.032, 0.032, 1.4, 8),
  );
  const candleMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#FFF4DC',
      emissive: new THREE.Color('#FFC664'),
      emissiveIntensity: 1.05,
      roughness: 0.35,
    }),
  );
  const candlePositions = [
    [-1.12, bdCenterZ - 2.3],
    [-1.12, bdCenterZ - 1.9],
    [-1.02, bdCenterZ - 1.5],
    [-0.92, bdCenterZ + 0.1],
    [-0.92, bdCenterZ + 0.5],
    [-1.02, bdCenterZ + 1.0],
  ];
  for (const [ox, cz] of candlePositions) {
    const c = new THREE.Mesh(candleGeo, candleMat);
    c.position.set(bdX + ox, 1.15, cz);
    backdropGroup.add(c);
  }

  scene.add(backdropGroup);

  // ---------------------------------------------------------------------------
  // 5. ROUND BANQUET TABLES, CREAM & GOLD CHAIRS, PLACE SETTINGS & FLORALS
  // ---------------------------------------------------------------------------
  const tablePositions: [number, number][] = [
    [-6.2, -6.5],
    [-2.4, -6.7],
    [1.6, -6.7],
    [5.6, -6.5],
    [-6.0, 6.2],
    [-2.1, 6.5],
    [1.9, 6.5],
    [5.8, 6.2],
    [7.8, -1.8],
    [7.9, 3.0],
  ];

  const linenProfile = [
    new THREE.Vector2(0.0, 0.74),
    new THREE.Vector2(0.9, 0.74),
    new THREE.Vector2(0.95, 0.69),
    new THREE.Vector2(0.99, 0.34),
    new THREE.Vector2(1.05, 0.01),
    new THREE.Vector2(0.0, 0.01),
  ];
  const tableGeo = trackDisposable(
    disposables,
    new THREE.LatheGeometry(linenProfile, 28),
  );
  const tableRimGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(0.91, 0.018, 6, 28),
  );
  const tableArchGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(0.5, 0.025, 6, 24, Math.PI),
  );
  const tableStandBaseGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.18, 0.22, 0.055, 16),
  );

  const tablesMesh = new THREE.InstancedMesh(
    tableGeo,
    linenMat,
    tablePositions.length,
  );
  const tableRims = new THREE.InstancedMesh(
    tableRimGeo,
    goldMat,
    tablePositions.length,
  );
  const tableArches = new THREE.InstancedMesh(
    tableArchGeo,
    goldMat,
    tablePositions.length,
  );
  const tableStandBases = new THREE.InstancedMesh(
    tableStandBaseGeo,
    goldMat,
    tablePositions.length,
  );

  const chairsPerTable = 8;
  const totalChairs = tablePositions.length * chairsPerTable;

  const chairSeatGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.215, 0.2, 0.058, 16),
  );
  const chairSeatApronGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(0.205, 0.013, 6, 16),
  );
  const chairBackGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.195, 0.195, 0.044, 16),
  );
  chairBackGeo.rotateX(Math.PI / 2);
  chairBackGeo.scale(0.92, 1.24, 1);

  const chairBackFrameGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(0.206, 0.019, 8, 20),
  );
  chairBackFrameGeo.scale(0.92, 1.24, 1);

  const chairLegGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.018, 0.012, 0.44, 6),
  );
  const chairStretcherGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.26, 0.013, 0.013),
  );

  const chairSeats = new THREE.InstancedMesh(
    chairSeatGeo,
    chairFabricMat,
    totalChairs,
  );
  const chairAprons = new THREE.InstancedMesh(
    chairSeatApronGeo,
    goldMat,
    totalChairs,
  );
  const chairBacks = new THREE.InstancedMesh(
    chairBackGeo,
    chairFabricMat,
    totalChairs,
  );
  const chairFrames = new THREE.InstancedMesh(
    chairBackFrameGeo,
    goldMat,
    totalChairs,
  );
  const chairLegs = new THREE.InstancedMesh(
    chairLegGeo,
    goldMat,
    totalChairs * 4,
  );
  const chairStretchers = new THREE.InstancedMesh(
    chairStretcherGeo,
    brassDarkMat,
    totalChairs * 2,
  );

  // Soft ambient contact shadows beneath banquet tables and individual chairs
  const tableShadowGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(3.1, 3.1),
  );
  const tableShadows = new THREE.InstancedMesh(
    tableShadowGeo,
    contactShadowMat,
    tablePositions.length,
  );
  const chairShadowGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(0.76, 0.76),
  );
  const chairShadows = new THREE.InstancedMesh(
    chairShadowGeo,
    contactShadowMat,
    totalChairs,
  );

  // Antique gold charger plates beneath cream porcelain dinner plates + silver cutlery + folded napkins
  const chargerGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.15, 0.145, 0.008, 16),
  );
  const chargers = new THREE.InstancedMesh(chargerGeo, goldMat, totalChairs);

  const platesGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.12, 0.106, 0.018, 16),
  );
  const plateMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#ECE6DB',
      roughness: 0.22,
      metalness: 0.05,
      envMapIntensity: 0.45,
    }),
  );
  const plates = new THREE.InstancedMesh(platesGeo, plateMat, totalChairs);

  const napkinGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.072, 0.016, 0.128),
  );
  const napkins = new THREE.InstancedMesh(napkinGeo, chairFabricMat, totalChairs);

  // Brushed silver cutlery flanking each place setting (left fork + right knife)
  const cutleryHandleGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.012, 0.004, 0.165),
  );
  const forkHeadGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.024, 0.004, 0.048),
  );
  const knifeBladeGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(0.018, 0.003, 0.088),
  );
  const forkHandles = new THREE.InstancedMesh(
    cutleryHandleGeo,
    silverMat,
    totalChairs,
  );
  const forkHeads = new THREE.InstancedMesh(forkHeadGeo, silverMat, totalChairs);
  const knifeHandles = new THREE.InstancedMesh(
    cutleryHandleGeo,
    silverMat,
    totalChairs,
  );
  const knifeBlades = new THREE.InstancedMesh(
    knifeBladeGeo,
    silverMat,
    totalChairs,
  );

  // Stemmed crystal wine goblets (LatheGeometry silhouette)
  const gobletProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.028, 0.0),
    new THREE.Vector2(0.024, 0.006),
    new THREE.Vector2(0.004, 0.01),
    new THREE.Vector2(0.004, 0.062),
    new THREE.Vector2(0.018, 0.074),
    new THREE.Vector2(0.032, 0.105),
    new THREE.Vector2(0.028, 0.132),
  ];
  const gobletGeo = trackDisposable(
    disposables,
    new THREE.LatheGeometry(gobletProfile, 10),
  );
  const gobletMat = trackDisposable(
    disposables,
    new THREE.MeshStandardMaterial({
      color: '#F2ECE2',
      roughness: 0.07,
      metalness: 0.24,
      envMapIntensity: 1.15,
      transparent: true,
      opacity: 0.64,
      side: THREE.DoubleSide,
    }),
  );
  const goblets = new THREE.InstancedMesh(gobletGeo, gobletMat, totalChairs);

  // Grounded AO shadow beneath raised stage edge & backdrop mound
  const stageShadowGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(4.6, 9.6),
  );
  const stageShadow = new THREE.Mesh(stageShadowGeo, contactShadowMat);
  stageShadow.rotation.x = -Math.PI / 2;
  stageShadow.position.set(-HALF_W + 2.3, 0.008, 0);
  scene.add(stageShadow);

  const backdropShadowGeo = trackDisposable(
    disposables,
    new THREE.PlaneGeometry(4.2, 9.8),
  );
  const backdropShadow = new THREE.Mesh(backdropShadowGeo, contactShadowMat);
  backdropShadow.rotation.x = -Math.PI / 2;
  backdropShadow.position.set(bdX - 0.9, 0.008, bdCenterZ - 0.2);
  scene.add(backdropShadow);

  let chairIdx = 0;
  let legIdx = 0;
  let stretcherIdx = 0;

  tablePositions.forEach(([tx, tz], tIdx) => {
    _dummy.position.set(tx, 0.009, tz);
    _dummy.rotation.set(-Math.PI / 2, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    tableShadows.setMatrixAt(tIdx, _dummy.matrix);

    _dummy.position.set(tx, 0, tz);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    tablesMesh.setMatrixAt(tIdx, _dummy.matrix);

    _dummy.position.set(tx, 0.742, tz);
    _dummy.rotation.set(Math.PI / 2, 0, 0);
    _dummy.updateMatrix();
    tableRims.setMatrixAt(tIdx, _dummy.matrix);

    _dummy.position.set(tx, 0.768, tz);
    _dummy.rotation.set(0, 0, 0);
    _dummy.updateMatrix();
    tableStandBases.setMatrixAt(tIdx, _dummy.matrix);

    _dummy.position.set(tx, 1.09, tz);
    _dummy.rotation.set(0, tIdx * 0.6, 0);
    _dummy.updateMatrix();
    tableArches.setMatrixAt(tIdx, _dummy.matrix);

    for (let c = 0; c < chairsPerTable; c++) {
      const angle = (c / chairsPerTable) * Math.PI * 2 + (tIdx % 2) * 0.2;
      const dist = 1.25;
      const cx = tx + Math.cos(angle) * dist;
      const cz = tz + Math.sin(angle) * dist;
      const yaw = Math.atan2(tx - cx, tz - cz);

      const px = tx + Math.cos(angle) * 0.64;
      const pz = tz + Math.sin(angle) * 0.64;
      _dummy.position.set(px, 0.746, pz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      chargers.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(px, 0.758, pz);
      _dummy.updateMatrix();
      plates.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(px, 0.774, pz);
      _dummy.rotation.set(0, -angle, 0);
      _dummy.updateMatrix();
      napkins.setMatrixAt(chairIdx, _dummy.matrix);

      // Tangential offset vector for left fork & right knife flanking each plate
      const radX = -Math.cos(angle); // points toward table center
      const radZ = -Math.sin(angle);
      const tanX = -Math.sin(angle);
      const tanZ = Math.cos(angle);
      const cutleryYaw = Math.atan2(radX, radZ);

      const fx = px - tanX * 0.165;
      const fz = pz - tanZ * 0.165;
      _dummy.position.set(fx, 0.744, fz);
      _dummy.rotation.set(0, cutleryYaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      forkHandles.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(fx + radX * 0.07, 0.744, fz + radZ * 0.07);
      _dummy.updateMatrix();
      forkHeads.setMatrixAt(chairIdx, _dummy.matrix);

      const kx = px + tanX * 0.165;
      const kz = pz + tanZ * 0.165;
      _dummy.position.set(kx, 0.744, kz);
      _dummy.updateMatrix();
      knifeHandles.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(kx + radX * 0.055, 0.745, kz + radZ * 0.055);
      _dummy.updateMatrix();
      knifeBlades.setMatrixAt(chairIdx, _dummy.matrix);

      const gx = tx + Math.cos(angle + 0.17) * 0.55;
      const gz = tz + Math.sin(angle + 0.17) * 0.55;
      _dummy.position.set(gx, 0.742, gz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      goblets.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(cx, 0.0085, cz);
      _dummy.rotation.set(-Math.PI / 2, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      chairShadows.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(cx, 0.44, cz);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      chairSeats.setMatrixAt(chairIdx, _dummy.matrix);

      _dummy.position.set(cx, 0.415, cz);
      _dummy.rotation.set(Math.PI / 2, 0, 0);
      _dummy.updateMatrix();
      chairAprons.setMatrixAt(chairIdx, _dummy.matrix);

      const backX = cx - Math.sin(yaw) * 0.19;
      const backZ = cz - Math.cos(yaw) * 0.19;
      _dummy.position.set(backX, 0.76, backZ);
      _dummy.rotation.set(-0.08, yaw, 0);
      _dummy.updateMatrix();
      chairBacks.setMatrixAt(chairIdx, _dummy.matrix);
      chairFrames.setMatrixAt(chairIdx, _dummy.matrix);

      const legOffsets = [
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ];
      for (const [lx, lz] of legOffsets) {
        const wx = cx + lx * Math.cos(yaw) + lz * Math.sin(yaw);
        const wz = cz - lx * Math.sin(yaw) + lz * Math.cos(yaw);
        _dummy.position.set(wx, 0.22, wz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        chairLegs.setMatrixAt(legIdx++, _dummy.matrix);
      }

      // Crossed horizontal antique-brass leg stretcher rails
      _dummy.position.set(cx, 0.17, cz);
      _dummy.rotation.set(0, yaw, 0);
      _dummy.updateMatrix();
      chairStretchers.setMatrixAt(stretcherIdx++, _dummy.matrix);

      _dummy.rotation.set(0, yaw + Math.PI / 2, 0);
      _dummy.updateMatrix();
      chairStretchers.setMatrixAt(stretcherIdx++, _dummy.matrix);

      chairIdx++;
    }
  });

  tableShadows.instanceMatrix.needsUpdate = true;
  tableShadows.computeBoundingSphere();
  scene.add(tableShadows);

  chairShadows.instanceMatrix.needsUpdate = true;
  chairShadows.computeBoundingSphere();
  scene.add(chairShadows);

  for (const m of [
    tablesMesh,
    tableRims,
    tableArches,
    tableStandBases,
    chairSeats,
    chairAprons,
    chairBacks,
    chairFrames,
    chairLegs,
    chairStretchers,
    chargers,
    plates,
    napkins,
    forkHandles,
    forkHeads,
    knifeHandles,
    knifeBlades,
    goblets,
  ]) {
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
    m.castShadow =
      !isSoftwareGl &&
      m !== goblets &&
      m !== napkins &&
      m !== forkHandles &&
      m !== forkHeads &&
      m !== knifeHandles &&
      m !== knifeBlades;
    m.receiveShadow = true;
    scene.add(m);
  }

  // Layered ivory, cream & soft blush pink floret clusters + muted olive foliage + slender stems
  const rand = createSeededRandom(202607);
  const floralCoords: { x: number; y: number; z: number; sx: number; sy: number; sz: number }[] = [];
  const leafCoords: { x: number; y: number; z: number; s: number }[] = [];
  const stemCoords: { x: number; y: number; z: number; rx: number; ry: number; rz: number; len: number }[] = [];

  // Banquet table floral arches (dense curved garland echoing 01-Hall.jpg)
  tablePositions.forEach(([tx, tz], tIdx) => {
    const archYaw = tIdx * 0.6;
    const cosY = Math.cos(archYaw);
    const sinY = Math.sin(archYaw);
    for (let f = 0; f < 38; f++) {
      const u = (f / 37) * Math.PI;
      const archR = 0.5 + (rand() - 0.5) * 0.14;
      const localX = Math.cos(u) * archR;
      const localY = 1.09 + Math.sin(u) * (archR * 1.06) + (rand() - 0.5) * 0.12;
      const localZ = (rand() - 0.5) * 0.22;
      const wx = tx + localX * cosY + localZ * sinY;
      const wz = tz - localX * sinY + localZ * cosY;
      const base = 0.048 + rand() * 0.052;
      floralCoords.push({
        x: wx,
        y: localY,
        z: wz,
        sx: base * (0.9 + rand() * 0.3),
        sy: base * (0.8 + rand() * 0.35),
        sz: base * (0.9 + rand() * 0.3),
      });
    }
    // Delicate stems anchoring tabletop centerpieces into the base collar
    for (let s = 0; s < 6; s++) {
      const u = (s / 5) * Math.PI;
      const localX = Math.cos(u) * 0.32;
      const localY = 0.96;
      const localZ = (rand() - 0.5) * 0.1;
      stemCoords.push({
        x: tx + localX * cosY + localZ * sinY,
        y: localY,
        z: tz - localX * sinY + localZ * cosY,
        rx: (rand() - 0.5) * 0.32,
        ry: archYaw,
        rz: (u - Math.PI / 2) * 0.55,
        len: 0.42 + rand() * 0.12,
      });
    }
    // Olive / sage greenery tucked along the base and edges of each table arch
    for (let l = 0; l < 18; l++) {
      const u = rand() * Math.PI;
      const archR = 0.5 + (rand() - 0.5) * 0.18;
      const localX = Math.cos(u) * archR;
      const localY = 1.06 + Math.sin(u) * archR + (rand() - 0.5) * 0.14;
      const localZ = (rand() - 0.5) * 0.26;
      leafCoords.push({
        x: tx + localX * cosY + localZ * sinY,
        y: localY,
        z: tz - localX * sinY + localZ * cosY,
        s: 0.75 + rand() * 0.65,
      });
    }
  });

  // Ceremonial backdrop lower floral cascade mound (matching 07-Backdrop.jpg)
  for (let i = 0; i < 260; i++) {
    const z = bdCenterZ - 4.2 + rand() * 8.0;
    const x = bdX - 0.22 - rand() * 1.55;
    const hFactor = Math.max(0.14, 1 - Math.abs(z - bdCenterZ) / 4.7);
    const base = 0.055 + rand() * 0.072;
    floralCoords.push({
      x,
      y: 0.12 + rand() * (1.28 * hFactor + 0.34),
      z,
      sx: base * (0.85 + rand() * 0.35),
      sy: base * (0.78 + rand() * 0.35),
      sz: base * (0.85 + rand() * 0.35),
    });
  }
  for (let i = 0; i < 95; i++) {
    const z = bdCenterZ - 4.25 + rand() * 8.1;
    const x = bdX - 0.2 - rand() * 1.6;
    const hFactor = Math.max(0.14, 1 - Math.abs(z - bdCenterZ) / 4.7);
    leafCoords.push({
      x,
      y: 0.1 + rand() * (1.2 * hFactor + 0.32),
      z,
      s: 0.85 + rand() * 0.8,
    });
  }

  // Airy cherry/orchid blossom sprays & slender branches crowning golden spiral stands (03-Florals.webp)
  for (const sp of spiralPositions) {
    for (let b = 0; b < 8; b++) {
      const a = (b / 8) * Math.PI * 2 + (rand() - 0.5) * 0.3;
      const reach = 0.45 + rand() * 0.42;
      stemCoords.push({
        x: sp.x + Math.cos(a) * reach,
        y: 3.44 + (rand() - 0.3) * 0.26,
        z: sp.z + Math.sin(a) * reach,
        rx: Math.sin(a) * 1.15,
        ry: 0,
        rz: -Math.cos(a) * 1.15,
        len: 0.95 + rand() * 0.55,
      });
    }
    for (let i = 0; i < 84; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.pow(rand(), 0.72) * 1.35;
      const base = 0.044 + rand() * 0.046;
      floralCoords.push({
        x: sp.x + Math.cos(a) * r,
        y: 3.48 + (rand() - 0.28) * 0.88,
        z: sp.z + Math.sin(a) * r * 1.15,
        sx: base * (1.0 + rand() * 0.4),
        sy: base * 0.56,
        sz: base * (1.0 + rand() * 0.4),
      });
    }
    for (let l = 0; l < 20; l++) {
      const a = rand() * Math.PI * 2;
      const r = rand() * 1.2;
      leafCoords.push({
        x: sp.x + Math.cos(a) * r,
        y: 3.42 + (rand() - 0.35) * 0.72,
        z: sp.z + Math.sin(a) * r * 1.1,
        s: 0.7 + rand() * 0.55,
      });
    }
  }

  const stemGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.008, 0.014, 1, 5),
  );
  const stems = new THREE.InstancedMesh(stemGeo, stemMat, stemCoords.length);
  stemCoords.forEach((sc, idx) => {
    _dummy.position.set(sc.x, sc.y, sc.z);
    _dummy.rotation.set(sc.rx, sc.ry, sc.rz);
    _dummy.scale.set(1, sc.len, 1);
    _dummy.updateMatrix();
    stems.setMatrixAt(idx, _dummy.matrix);
  });
  stems.instanceMatrix.needsUpdate = true;
  stems.computeBoundingSphere();
  scene.add(stems);

  const blossomGeo = trackDisposable(
    disposables,
    new THREE.DodecahedronGeometry(1, 0),
  );
  const florals = new THREE.InstancedMesh(
    blossomGeo,
    floralMat,
    floralCoords.length,
  );
  // Ivory white, warm cream, and soft blush pink blossom palette
  const flowerTints = ['#F2ECE3', '#E8DFD0', '#EED4D2', '#E5C5C4', '#F5EFE8'];
  floralCoords.forEach((fc, idx) => {
    _dummy.position.set(fc.x, fc.y, fc.z);
    _dummy.rotation.set(rand() * 3.14, rand() * 3.14, rand() * 3.14);
    _dummy.scale.set(fc.sx, fc.sy, fc.sz);
    _dummy.updateMatrix();
    florals.setMatrixAt(idx, _dummy.matrix);
    _color.set(flowerTints[idx % flowerTints.length]);
    florals.setColorAt(idx, _color);
  });
  florals.instanceMatrix.needsUpdate = true;
  if (florals.instanceColor) florals.instanceColor.needsUpdate = true;
  florals.computeBoundingSphere();
  florals.castShadow = !isSoftwareGl;
  florals.receiveShadow = true;
  scene.add(florals);

  const leafGeo = trackDisposable(
    disposables,
    new THREE.CircleGeometry(0.068, 5),
  );
  leafGeo.scale(1.45, 0.52, 1);
  const foliage = new THREE.InstancedMesh(
    leafGeo,
    foliageMat,
    leafCoords.length,
  );
  const leafTints = ['#53674B', '#627456', '#42533B', '#718065'];
  leafCoords.forEach((lc, idx) => {
    _dummy.position.set(lc.x, lc.y, lc.z);
    _dummy.rotation.set(rand() * 3.14, rand() * 3.14, rand() * 3.14);
    _dummy.scale.setScalar(lc.s);
    _dummy.updateMatrix();
    foliage.setMatrixAt(idx, _dummy.matrix);
    _color.set(leafTints[idx % leafTints.length]);
    foliage.setColorAt(idx, _color);
  });
  foliage.instanceMatrix.needsUpdate = true;
  if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
  foliage.computeBoundingSphere();
  foliage.receiveShadow = true;
  scene.add(foliage);

  // ---------------------------------------------------------------------------
  // 6. DARK CIRCULAR CEILING SECTIONS, TRUSSES & CHANDELIERS
  // ---------------------------------------------------------------------------
  const ceilingRingGroup = new THREE.Group();
  const fullCeilingGroup = new THREE.Group();
  const chandelierGroup = new THREE.Group();

  // Full matte charcoal-black starry ceiling slab (hidden in isometric cutaway & floorplan!)
  const darkSlabGeo = trackDisposable(
    disposables,
    new THREE.BoxGeometry(ROOM_WIDTH + 0.8, 0.25, ROOM_DEPTH + 0.8),
  );
  const darkSlab = new THREE.Mesh(darkSlabGeo, darkCeilingMat);
  darkSlab.position.set(0, WALL_HEIGHT + 0.12, 0);
  fullCeilingGroup.add(darkSlab);

  // Recessed stepped circular ceiling dome & light-ivory lavender-lit collar rings
  const domeDiscGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(5.65, 5.75, 0.26, 64),
  );
  const domeDisc = new THREE.Mesh(domeDiscGeo, ceilingDomeMat);
  domeDisc.position.set(0.4, WALL_HEIGHT - 0.04, -0.4);
  ceilingRingGroup.add(domeDisc);

  const medallionOuterGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(5.55, 0.26, 12, 64),
  );
  const medallionOuter = new THREE.Mesh(medallionOuterGeo, trimMat);
  medallionOuter.rotation.x = Math.PI / 2;
  medallionOuter.position.set(0.4, WALL_HEIGHT - 0.18, -0.4);
  ceilingRingGroup.add(medallionOuter);

  const medallionInnerGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(3.9, 0.16, 10, 56),
  );
  const medallionInner = new THREE.Mesh(medallionInnerGeo, trimMat);
  medallionInner.rotation.x = Math.PI / 2;
  medallionInner.position.set(0.4, WALL_HEIGHT - 0.28, -0.4);
  ceilingRingGroup.add(medallionInner);

  // 16 glowing recessed puck lights around the circular ceiling dome
  const puckCount = 16;
  const puckGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14),
  );
  const pucks = new THREE.InstancedMesh(puckGeo, puckGlowMat, puckCount);
  for (let i = 0; i < puckCount; i++) {
    const a = (i / puckCount) * Math.PI * 2;
    _dummy.position.set(
      0.4 + Math.cos(a) * 4.85,
      WALL_HEIGHT - 0.19,
      -0.4 + Math.sin(a) * 4.85,
    );
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    pucks.setMatrixAt(i, _dummy.matrix);
  }
  pucks.instanceMatrix.needsUpdate = true;
  pucks.computeBoundingSphere();
  ceilingRingGroup.add(pucks);

  // Circular aluminum lighting trusses
  const trussOuterGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(4.5, 0.085, 8, 56),
  );
  const trussOuter = new THREE.Mesh(trussOuterGeo, trussMetalMat);
  trussOuter.rotation.x = Math.PI / 2;
  trussOuter.position.set(0.4, WALL_HEIGHT - 0.65, -0.4);
  ceilingRingGroup.add(trussOuter);

  const trussLowerGeo = trackDisposable(
    disposables,
    new THREE.TorusGeometry(3.3, 0.06, 8, 48),
  );
  const trussLower = new THREE.Mesh(trussLowerGeo, trussMetalMat);
  trussLower.rotation.x = Math.PI / 2;
  trussLower.position.set(0.4, WALL_HEIGHT - 1.12, -0.4);
  ceilingRingGroup.add(trussLower);

  // Instanced moving-head stage lights + glowing violet lenses
  const fixtureCount = 12;
  const fixtureGeo = trackDisposable(
    disposables,
    new THREE.CylinderGeometry(0.15, 0.17, 0.36, 10),
  );
  const lensGeo = trackDisposable(
    disposables,
    new THREE.CircleGeometry(0.11, 10),
  );
  const fixtures = new THREE.InstancedMesh(fixtureGeo, fixtureMat, fixtureCount);
  const lenses = new THREE.InstancedMesh(lensGeo, lensVioletMat, fixtureCount);

  for (let i = 0; i < fixtureCount; i++) {
    const angle = (i / fixtureCount) * Math.PI * 2;
    const fx = 0.4 + Math.cos(angle) * 4.5;
    const fz = -0.4 + Math.sin(angle) * 4.5;
    _dummy.position.set(fx, WALL_HEIGHT - 0.85, fz);
    _dummy.rotation.set(0.32 * Math.sin(angle), -angle, 0.32 * Math.cos(angle));
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    fixtures.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(fx, WALL_HEIGHT - 1.04, fz);
    _dummy.rotation.set(Math.PI / 2, 0, 0);
    _dummy.updateMatrix();
    lenses.setMatrixAt(i, _dummy.matrix);
  }
  fixtures.instanceMatrix.needsUpdate = true;
  fixtures.computeBoundingSphere();
  lenses.instanceMatrix.needsUpdate = true;
  lenses.computeBoundingSphere();
  ceilingRingGroup.add(fixtures, lenses);

  // Grand central crystal chandelier
  const centralChandelier = buildCrystalChandelier(
    1.12,
    goldMat,
    crystalMat,
    chandelierGlowMat,
    ceilingDomeMat,
    disposables,
  );
  centralChandelier.position.set(0.4, WALL_HEIGHT - 0.62, -0.4);
  chandelierGroup.add(centralChandelier);

  // Three flanking smaller crystal chandeliers matching the real ballroom photos
  const sideChandelierCoords: [number, number, number][] = [
    [-5.9, WALL_HEIGHT - 0.72, -5.2],
    [5.9, WALL_HEIGHT - 0.72, -5.2],
    [-6.6, WALL_HEIGHT - 0.72, 4.4],
  ];
  for (const [cx, cy, cz] of sideChandelierCoords) {
    const small = buildCrystalChandelier(
      0.56,
      goldMat,
      crystalMat,
      chandelierGlowMat,
      ceilingDomeMat,
      disposables,
    );
    small.position.set(cx, cy, cz);
    chandelierGroup.add(small);
  }

  scene.add(fullCeilingGroup);
  scene.add(ceilingRingGroup);
  scene.add(chandelierGroup);

  // ---------------------------------------------------------------------------
  // 7. DUAL-MODE LIGHTING RIG (Evening Default ↔ Natural Daylight Simulation)
  // ---------------------------------------------------------------------------
  const hemiLight = new THREE.HemisphereLight('#A99FC0', '#443429', 0.32);
  hemiLight.position.set(0, 30, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFE0B0', 0.85);
  keyLight.position.set(19, 25, 21);
  keyLight.castShadow = !isSoftwareGl;
  if (!isSoftwareGl) {
    const shadowSize =
      typeof window !== 'undefined' && window.innerWidth < 768 ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 6;
    keyLight.shadow.camera.far = 72;
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 18;
    keyLight.shadow.camera.bottom = -18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.03;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#A298BF', 0.24);
  rimLight.position.set(-20, 14, -18);
  scene.add(rimLight);

  const chandelierLight = new THREE.PointLight('#F5C875', 28, 28, 1.35);
  chandelierLight.position.set(0.4, 5.1, -0.4);
  scene.add(chandelierLight);

  const violetLight = new THREE.PointLight('#A262F0', 10.5, 14, 1.7);
  violetLight.position.set(danceCenterX - 1.4, 1.5, danceCenterZ - 0.15);
  scene.add(violetLight);

  const ceilingVioletLight = new THREE.PointLight('#A795C4', 10.0, 16, 1.55);
  ceilingVioletLight.position.set(0.4, WALL_HEIGHT - 0.8, -0.4);
  scene.add(ceilingVioletLight);

  const applyLightingBlend = (rawFactor: number) => {
    const t = THREE.MathUtils.clamp(rawFactor, 0, 1);

    _tmpBg.copy(_eveBg).lerp(_dayBg, t);
    studioColor.copy(_tmpBg);
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(_tmpBg);
    }

    scene.environmentIntensity = THREE.MathUtils.lerp(0.34, 0.62, t);

    hemiLight.color.copy(_eveHemiSky).lerp(_dayHemiSky, t);
    hemiLight.groundColor.copy(_eveHemiGround).lerp(_dayHemiGround, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.32, 0.68, t);

    keyLight.color.copy(_eveKeyColor).lerp(_dayKeyColor, t);
    keyLight.intensity = THREE.MathUtils.lerp(0.85, 1.55, t);

    rimLight.color.copy(_eveRimColor).lerp(_dayRimColor, t);
    rimLight.intensity = THREE.MathUtils.lerp(0.24, 0.42, t);

    chandelierLight.color.copy(_eveChandelierColor).lerp(_dayChandelierColor, t);
    chandelierLight.intensity = THREE.MathUtils.lerp(28, 8.5, t);
    chandelierLight.distance = THREE.MathUtils.lerp(28, 24, t);
    chandelierLight.decay = THREE.MathUtils.lerp(1.35, 1.5, t);

    violetLight.color.copy(_eveVioletColor).lerp(_dayVioletColor, t);
    violetLight.intensity = THREE.MathUtils.lerp(10.5, 1.6, t);
    violetLight.distance = THREE.MathUtils.lerp(14, 11, t);
    violetLight.decay = THREE.MathUtils.lerp(1.7, 2.0, t);

    ceilingVioletLight.color.copy(_eveCeilVioletColor).lerp(_dayCeilVioletColor, t);
    ceilingVioletLight.intensity = THREE.MathUtils.lerp(10.0, 2.2, t);
    ceilingVioletLight.distance = THREE.MathUtils.lerp(16, 14, t);
    ceilingVioletLight.decay = THREE.MathUtils.lerp(1.55, 1.8, t);

    ceilingDomeMat.emissiveIntensity = THREE.MathUtils.lerp(0.34, 0.05, t);
    chandelierGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.65, 0.52, t);
    crystalMat.emissiveIntensity = THREE.MathUtils.lerp(0.56, 0.14, t);
    puckGlowMat.emissiveIntensity = THREE.MathUtils.lerp(1.85, 0.42, t);
    coveGlowMat.emissiveIntensity = THREE.MathUtils.lerp(0.92, 0.18, t);
    lensVioletMat.emissiveIntensity = THREE.MathUtils.lerp(1.85, 0.28, t);
    candleMat.emissiveIntensity = THREE.MathUtils.lerp(1.35, 0.35, t);
    washMat.opacity = THREE.MathUtils.lerp(0.95, 0.12, t);
    sheerCurtainMat.emissiveIntensity = THREE.MathUtils.lerp(0.04, 0.22, t);
    screenMat.emissiveIntensity = THREE.MathUtils.lerp(0.68, 0.34, t);
    darkCeilingMat.emissiveIntensity = THREE.MathUtils.lerp(0.12, 0.06, t);
    studioShadowMat.opacity = THREE.MathUtils.lerp(0.34, 0.26, t);
    contactShadowMat.opacity = THREE.MathUtils.lerp(0.78, 0.66, t);

    const winIntensity = THREE.MathUtils.lerp(0.14, 0.62, t);
    for (let i = 0; i < windowGlassMats.length; i++) {
      const gm = windowGlassMats[i];
      gm.emissive.copy(_eveWindowEmissive).lerp(_dayWindowEmissive, t);
      gm.emissiveIntensity = winIntensity;
    }
  };

  applyLightingBlend(0);

  return {
    scene,
    applyVisibilityState(state: BallroomSceneState) {
      ceilingRingGroup.visible = state.showCeiling;
      fullCeilingGroup.visible = state.showCeiling && state.showFullCeiling;
      ceilingVioletLight.visible = state.showCeiling;
      chandelierGroup.visible = state.showChandelier;
      chandelierLight.visible = state.showChandelier;
      southCurtainGroup.visible = state.showSouthCurtains;
    },
    applyLightingBlend,
    dispose() {
      for (const item of disposables) {
        item.dispose();
      }
      if (scene.environment) {
        scene.environment.dispose();
        scene.environment = null;
      }
    },
  };
}
