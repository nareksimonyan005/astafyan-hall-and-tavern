import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  buildBallroomScene,
  type BallroomSceneHandle,
  type LightingModeId,
} from './ballroomScene';
import {
  BALLROOM_HOTSPOTS,
  CAMERA_MODE_PRESETS,
  getHotspotById,
  type CameraModeId,
  type CameraPreset,
  type HotspotId,
} from './viewpoints';

export interface ProjectedHotspot {
  id: HotspotId;
  x: number;
  y: number;
  visible: boolean;
}

export interface BallroomViewport3DProps {
  cameraMode: CameraModeId;
  lightingMode?: LightingModeId;
  activeHotspot: HotspotId | null;
  resetToken: number;
  showHotspots: boolean;
  showRoof: boolean;
  hotspotLabels: Record<HotspotId, string>;
  zoomCommand: { id: number; direction: 'in' | 'out' } | null;
  ariaLabel?: string;
  onSelectHotspot: (id: HotspotId) => void;
  onWebGLUnavailable: () => void;
  onLoadProgress?: (progress: number) => void;
}

// Pre-allocated math helpers (zero GC inside render loop)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _dollyDir = new THREE.Vector3();

function detectWebGLAvailability(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const testCanvas = document.createElement('canvas');
    const gl =
      testCanvas.getContext('webgl2') ||
      testCanvas.getContext('webgl');
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const param = debugInfo ? debugInfo.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export default function BallroomViewport3D({
  cameraMode,
  lightingMode = 'evening',
  activeHotspot,
  resetToken,
  showHotspots,
  showRoof,
  hotspotLabels,
  zoomCommand,
  ariaLabel = 'Astafyan Hall 3D',
  onSelectHotspot,
  onWebGLUnavailable,
  onLoadProgress,
}: BallroomViewport3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pinRefs = useRef<Partial<Record<HotspotId, HTMLButtonElement | null>>>({});
  const handleRef = useRef<BallroomSceneHandle | null>(null);
  const applyPresetRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const setLightingModeRef = useRef<((mode: LightingModeId) => void) | null>(null);
  const zoomByRef = useRef<((direction: 'in' | 'out') => void) | null>(null);
  const onUnavailableRef = useRef(onWebGLUnavailable);
  const onLoadProgressRef = useRef(onLoadProgress);
  const showHotspotsRef = useRef(showHotspots);
  const showRoofRef = useRef(showRoof);
  const hideChandelierPinRef = useRef(cameraMode === 'floorplan' || (!showRoof && cameraMode === 'isometric' && activeHotspot === null));
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    onUnavailableRef.current = onWebGLUnavailable;
  }, [onWebGLUnavailable]);

  useEffect(() => {
    onLoadProgressRef.current = onLoadProgress;
  }, [onLoadProgress]);

  useEffect(() => {
    showHotspotsRef.current = showHotspots;
    requestRenderRef.current?.();
  }, [showHotspots]);

  useEffect(() => {
    showRoofRef.current = showRoof;
    hideChandelierPinRef.current =
      cameraMode === 'floorplan' ||
      (!showRoof && cameraMode === 'isometric' && activeHotspot === null);
    requestRenderRef.current?.();
  }, [cameraMode, showRoof, activeHotspot]);

  // Mount Three.js renderer once inside dedicated empty container ref
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    onLoadProgressRef.current?.(20);

    const { supported, isSoftwareGl } = detectWebGLAvailability();
    if (!supported) {
      onUnavailableRef.current();
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      onUnavailableRef.current();
      return;
    }

    const initialDayFactor = lightingMode === 'day' ? 1 : 0;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.AgXToneMapping;
    // Calibrated AgX exposure preserves rich warm-amber highlights without clay washout
    renderer.toneMappingExposure = THREE.MathUtils.lerp(0.94, 0.96, initialDayFactor);
    const pixelRatio = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);

    onLoadProgressRef.current?.(45);

    const maxAnisotropy = Math.min(
      renderer.capabilities.getMaxAnisotropy(),
      8,
    );
    const sceneHandle = buildBallroomScene(maxAnisotropy, isSoftwareGl);
    handleRef.current = sceneHandle;

    onLoadProgressRef.current?.(72);

    // Zero-dependency procedural studio environment map for crisp gold & marble reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    sceneHandle.scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    envScene.dispose();
    pmrem.dispose();

    const initialPreset = activeHotspot
      ? getHotspotById(activeHotspot).camera
      : CAMERA_MODE_PRESETS[cameraMode];

    const camera = new THREE.PerspectiveCamera(
      initialPreset.fov,
      width / height,
      0.2,
      150,
    );
    camera.position.set(...initialPreset.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initialPreset.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.068;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = initialPreset.minDistance;
    controls.maxDistance = initialPreset.maxDistance;
    controls.minPolarAngle = 0.02;
    controls.maxPolarAngle = initialPreset.maxPolarAngle;
    controls.rotateSpeed = 0.65;
    controls.zoomSpeed = 0.85;
    controls.update();

    sceneHandle.applyLightingBlend(initialDayFactor);

    sceneHandle.applyVisibilityState({
      showCeiling: initialPreset.showCeiling,
      showFullCeiling: initialPreset.showFullCeiling,
      showChandelier: initialPreset.showChandelier,
      showSouthCurtains: initialPreset.showSouthCurtains,
    });

    // Selective half-resolution bloom on real GPUs only (bypassed on SwiftShader/software GL)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let outputPass: OutputPass | null = null;
    if (!isSoftwareGl) {
      renderer.compile(sceneHandle.scene, camera);
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(width, height);
      composer.addPass(new RenderPass(sceneHandle.scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(
          Math.max(1, Math.floor(width / 2)),
          Math.max(1, Math.floor(height / 2)),
        ),
        THREE.MathUtils.lerp(0.18, 0.05, initialDayFactor),
        0.32,
        0.98,
      );
      composer.addPass(bloomPass);
      outputPass = new OutputPass();
      composer.addPass(outputPass);
    }

    onLoadProgressRef.current?.(95);

    let disposed = false;
    let rafId = 0;
    let timeoutId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lightBlend = initialDayFactor;
    let lightFrom = initialDayFactor;
    let lightTarget = initialDayFactor;
    let lightStartTime = 0;
    let lightTransitionActive = false;
    const LIGHT_TRANSITION_MS = 800;
    let targetFov = initialPreset.fov;
    let lastTime = performance.now();
    let currentWidth = width;
    let currentHeight = height;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function updateHotspotPins() {
      const visibleMode = showHotspotsRef.current;
      const hideChandelierPin = hideChandelierPinRef.current;
      for (const hs of BALLROOM_HOTSPOTS) {
        const el = pinRefs.current[hs.id];
        if (!el) continue;
        if (!visibleMode || (hideChandelierPin && hs.id === 'chandeliers')) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.set(hs.anchor3D[0], hs.anchor3D[1], hs.anchor3D[2]);
        _projVec.project(camera);
        const inFront = _projVec.z >= -1 && _projVec.z <= 1;
        const px = (_projVec.x * 0.5 + 0.5) * currentWidth;
        const py = (-_projVec.y * 0.5 + 0.5) * currentHeight;
        const inside =
          inFront &&
          px >= 24 &&
          px <= currentWidth - 24 &&
          py >= 24 &&
          py <= currentHeight - 86;
        if (inside) {
          el.style.transform = `translate(-50%, -50%) translate3d(${px.toFixed(
            1,
          )}px, ${py.toFixed(1)}px, 0)`;
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const status = sync
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : gl.ALREADY_SIGNALED;
          if (status === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 6);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 65);
          }
        };
        timeoutId = window.setTimeout(poll, 6);
      } else {
        timeoutId = window.setTimeout(cb, 65);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = window.requestAnimationFrame((now) => {
        if (disposed) return;
        const dt = Math.min((now - lastTime) / 1000, 0.06);
        lastTime = now;
        renderDirty = false;

        if (transitionActive) {
          const lambda = 6.5;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            _targetPos.x,
            lambda,
            dt,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            _targetPos.y,
            lambda,
            dt,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            _targetPos.z,
            lambda,
            dt,
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            _targetLook.x,
            lambda,
            dt,
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            _targetLook.y,
            lambda,
            dt,
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            _targetLook.z,
            lambda,
            dt,
          );
          const nextFov = THREE.MathUtils.damp(camera.fov, targetFov, lambda, dt);
          if (Math.abs(nextFov - camera.fov) > 0.01) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }

          if (
            camera.position.distanceTo(_targetPos) < 0.03 &&
            controls.target.distanceTo(_targetLook) < 0.03 &&
            Math.abs(camera.fov - targetFov) < 0.05
          ) {
            camera.position.copy(_targetPos);
            controls.target.copy(_targetLook);
            camera.fov = targetFov;
            camera.updateProjectionMatrix();
            transitionActive = false;
          } else {
            renderDirty = true;
          }
        }

        if (lightTransitionActive) {
          const progress = Math.min(1, (now - lightStartTime) / LIGHT_TRANSITION_MS);
          // Smooth cubic ease-in-out
          const eased =
            progress < 0.5
              ? 4 * progress * progress * progress
              : 1 - Math.pow(-2 * progress + 2, 3) / 2;
          lightBlend = THREE.MathUtils.lerp(lightFrom, lightTarget, eased);
          sceneHandle.applyLightingBlend(lightBlend);
          renderer.toneMappingExposure = THREE.MathUtils.lerp(0.94, 0.96, lightBlend);
          if (bloomPass) {
            bloomPass.strength = THREE.MathUtils.lerp(0.18, 0.05, lightBlend);
          }
          if (progress >= 1) {
            lightBlend = lightTarget;
            lightTransitionActive = false;
          } else {
            renderDirty = true;
          }
        }

        const dampingChanged = controls.update();
        if (dampingChanged && controls.enableDamping) {
          renderDirty = true;
        }

        if (composer) {
          composer.render();
        } else {
          renderer.render(sceneHandle.scene, camera);
        }
        updateHotspotPins();

        const done = () => {
          renderBusy = false;
          if (renderDirty && !disposed) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    }

    requestRenderRef.current = requestRender;

    setLightingModeRef.current = (mode: LightingModeId) => {
      const nextTarget = mode === 'day' ? 1 : 0;
      if (Math.abs(nextTarget - lightBlend) < 0.001 && !lightTransitionActive) {
        return;
      }
      if (prefersReducedMotion || isSoftwareGl) {
        lightTransitionActive = false;
        lightFrom = nextTarget;
        lightTarget = nextTarget;
        lightBlend = nextTarget;
        sceneHandle.applyLightingBlend(lightBlend);
        renderer.toneMappingExposure = THREE.MathUtils.lerp(0.94, 0.96, lightBlend);
        if (bloomPass) {
          bloomPass.strength = THREE.MathUtils.lerp(0.18, 0.05, lightBlend);
        }
      } else {
        lightFrom = lightBlend;
        lightTarget = nextTarget;
        lightStartTime = performance.now();
        lightTransitionActive = true;
      }
      requestRender();
    };

    applyPresetRef.current = (preset: CameraPreset) => {
      sceneHandle.applyVisibilityState({
        showCeiling: preset.showCeiling,
        showFullCeiling: preset.showFullCeiling,
        showChandelier: preset.showChandelier,
        showSouthCurtains: preset.showSouthCurtains,
      });

      controls.minDistance = preset.minDistance;
      controls.maxDistance = preset.maxDistance;
      controls.maxPolarAngle = preset.maxPolarAngle;

      _targetPos.set(...preset.position);
      _targetLook.set(...preset.target);
      targetFov = preset.fov;

      if (prefersReducedMotion || isSoftwareGl) {
        transitionActive = false;
        camera.position.copy(_targetPos);
        controls.target.copy(_targetLook);
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
        controls.update();
      } else {
        transitionActive = true;
      }
      lastTime = performance.now();
      requestRender();
    };

    zoomByRef.current = (direction: 'in' | 'out') => {
      _dollyDir.subVectors(camera.position, controls.target);
      const dist = _dollyDir.length();
      if (dist < 0.001) return;
      const factor = direction === 'in' ? 0.8 : 1.24;
      const nextDist = THREE.MathUtils.clamp(
        dist * factor,
        controls.minDistance,
        controls.maxDistance,
      );
      _dollyDir.normalize().multiplyScalar(nextDist);
      _targetPos.copy(controls.target).add(_dollyDir);
      _targetLook.copy(controls.target);
      targetFov = camera.fov;

      if (prefersReducedMotion || isSoftwareGl) {
        transitionActive = false;
        camera.position.copy(_targetPos);
        controls.update();
      } else {
        transitionActive = true;
      }
      lastTime = performance.now();
      requestRender();
    };

    const handleControlStart = () => {
      transitionActive = false;
    };
    const handleControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      onUnavailableRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry || disposed) return;
      const w = Math.max(Math.floor(entry.contentRect.width), 1);
      const h = Math.max(Math.floor(entry.contentRect.height), 1);
      currentWidth = w;
      currentHeight = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) {
        composer.setSize(w, h);
      }
      if (bloomPass) {
        bloomPass.setSize(
          Math.max(1, Math.floor(w / 2)),
          Math.max(1, Math.floor(h / 2)),
        );
      }
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();
    onLoadProgressRef.current?.(100);

    return () => {
      disposed = true;
      applyPresetRef.current = null;
      setLightingModeRef.current = null;
      zoomByRef.current = null;
      requestRenderRef.current = null;
      handleRef.current = null;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost,
      );
      if (bloomPass) bloomPass.dispose();
      if (outputPass) outputPass.dispose();
      if (composer) composer.dispose();
      sceneHandle.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Intentionally initialize renderer once on mount so language & React UI changes never reset the camera
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply camera preset when mode, hotspot, or reset changes
  const isFirstEffectRef = useRef(true);
  useEffect(() => {
    if (isFirstEffectRef.current) {
      isFirstEffectRef.current = false;
      return;
    }
    const basePreset = activeHotspot
      ? getHotspotById(activeHotspot).camera
      : CAMERA_MODE_PRESETS[cameraMode];
    const effectivePreset: CameraPreset =
      !activeHotspot && cameraMode === 'isometric' && !showRoofRef.current
        ? {
            ...basePreset,
            showCeiling: false,
            showFullCeiling: false,
            showChandelier: false,
          }
        : basePreset;
    applyPresetRef.current?.(effectivePreset);
  }, [cameraMode, activeHotspot, resetToken]);

  // Toggle ceiling & chandelier visibility immediately without moving the isometric camera
  const isFirstRoofRef = useRef(true);
  useEffect(() => {
    if (isFirstRoofRef.current) {
      isFirstRoofRef.current = false;
      return;
    }
    const handle = handleRef.current;
    if (!handle || activeHotspot !== null || cameraMode !== 'isometric') return;
    const basePreset = CAMERA_MODE_PRESETS.isometric;
    handle.applyVisibilityState({
      showCeiling: showRoof && basePreset.showCeiling,
      showFullCeiling: showRoof && basePreset.showFullCeiling,
      showChandelier: showRoof && basePreset.showChandelier,
      showSouthCurtains: basePreset.showSouthCurtains,
    });
    requestRenderRef.current?.();
  }, [showRoof, cameraMode, activeHotspot]);

  // Smoothly transition lighting mood without altering camera position or target
  const isFirstLightingRef = useRef(true);
  useEffect(() => {
    if (isFirstLightingRef.current) {
      isFirstLightingRef.current = false;
      return;
    }
    setLightingModeRef.current?.(lightingMode);
  }, [lightingMode]);

  // Execute smooth zoom button commands
  useEffect(() => {
    if (!zoomCommand) return;
    zoomByRef.current?.(zoomCommand.direction);
  }, [zoomCommand]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Dedicated empty mount target for WebGL canvas */}
      <div
        ref={containerRef}
        aria-label={ariaLabel}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Projected 3D-to-2D hotspot pins (solid RGBA, zero backdrop-blur, zero pulsing dots) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {BALLROOM_HOTSPOTS.map((hs, index) => {
          const isSelected = activeHotspot === hs.id;
          return (
            <button
              key={hs.id}
              ref={(node) => {
                pinRefs.current[hs.id] = node;
              }}
              type="button"
              onClick={() => onSelectHotspot(hs.id)}
              aria-label={hotspotLabels[hs.id]}
              aria-pressed={isSelected}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`absolute inline-flex items-center gap-1.5 rounded-[3px] border px-2 py-1 text-[11.5px] font-medium whitespace-nowrap shadow-[0_2px_10px_rgba(24,14,7,0.34)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E3C28E] ${
                isSelected
                  ? 'border-[#E3C28E] bg-[#2D1B0D] text-[#E3C28E]'
                  : 'border-[#E3C28E]/65 bg-[rgba(35,22,12,0.88)] text-[#FAF6EF] hover:border-[#E3C28E] hover:bg-[#2D1B0D]'
              }`}
            >
              <span className="font-display text-[12px] leading-none text-[#E3C28E]">
                {index + 1}
              </span>
              <span className="hidden sm:inline">{hotspotLabels[hs.id]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
