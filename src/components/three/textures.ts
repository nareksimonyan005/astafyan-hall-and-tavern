import * as THREE from 'three';

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

function finalizeDataTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates warm greige-cream Venetian plaster wall texture matching Astafyan Hall's
 * subtle mottled plaster bays between fluted cream pilasters.
 */
export function createVenetianPlasterTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const rand = createSeededRandom(73819);

  // Warm beige Venetian plaster gradient matching #D8C9B4 with subtle crown/base shadowing
  const bg = ctx.createLinearGradient(0, 0, 0, size);
  bg.addColorStop(0, '#C2B19A');
  bg.addColorStop(0.5, '#D8C9B4');
  bg.addColorStop(1, '#BCAA92');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Soft trowel mottling mimicking authentic satin Venetian plaster
  for (let i = 0; i < 85; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 30 + rand() * 108;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    const bright = rand() > 0.5;
    g.addColorStop(
      0,
      bright ? 'rgba(236, 224, 206, 0.14)' : 'rgba(134, 114, 92, 0.17)',
    );
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Fine mineral grain
  for (let p = 0; p < 180; p++) {
    const px = rand() * size;
    const py = rand() * size;
    ctx.fillStyle =
      p % 2 === 0 ? 'rgba(244, 234, 218, 0.08)' : 'rgba(116, 98, 78, 0.09)';
    ctx.fillRect(px, py, 2 + rand() * 4, 2 + rand() * 4);
  }

  return finalizeColorTexture(canvas, 3, 1, maxAnisotropy);
}

/**
 * Generates natural pearl-ivory marble floor tiles (albedo + paired linear roughness map)
 * calibrated to avoid overexposure while preserving gentle chandelier reflections.
 */
export function createIvoryMarbleTextureSet(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!ctx || !rCtx) {
    return {
      map: new THREE.CanvasTexture(colorCanvas),
      roughnessMap: new THREE.CanvasTexture(roughCanvas),
    };
  }

  const rand = createSeededRandom(104729);

  // Polished warm gray-ivory marble matching #D6D0C8 (calibrated against glare)
  ctx.fillStyle = '#D6D0C8';
  ctx.fillRect(0, 0, size, size);

  // Satin-polished roughness (~0.24–0.32 in linear space -> never mirror-like)
  rCtx.fillStyle = 'rgb(68,68,68)';
  rCtx.fillRect(0, 0, size, size);

  const tiles = 2;
  const tileSize = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const shade = Math.floor(204 + rand() * 12);
      ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 11})`;
      ctx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);

      const rVal = Math.floor(60 + rand() * 20);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(tx * tileSize, ty * tileSize, tileSize, tileSize);
    }
  }

  // Soft mineral clouding inside each stone slab
  for (let c = 0; c < 18; c++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const cr = 45 + rand() * 115;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, cr);
    grad.addColorStop(
      0,
      c % 2 === 0 ? 'rgba(162, 148, 132, 0.14)' : 'rgba(222, 214, 202, 0.14)',
    );
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic layered diagonal marble veins (warm taupe & soft slate)
  for (let v = 0; v < 42; v++) {
    ctx.beginPath();
    rCtx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    rCtx.moveTo(x, y);
    const steps = 10 + Math.floor(rand() * 18);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.35) * 42;
      y += (rand() - 0.45) * 32;
      ctx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    const alpha = 0.09 + rand() * 0.16;
    ctx.strokeStyle =
      v % 3 === 0
        ? `rgba(136, 118, 98, ${alpha})`
        : `rgba(104, 98, 96, ${alpha})`;
    ctx.lineWidth = 0.65 + rand() * 2.5;
    ctx.stroke();

    rCtx.strokeStyle = `rgba(108,108,108,${0.2 + rand() * 0.16})`;
    rCtx.lineWidth = ctx.lineWidth;
    rCtx.stroke();
  }

  // Crisp subtle tile grout lines (matte on roughness map)
  ctx.strokeStyle = 'rgba(124, 112, 98, 0.46)';
  ctx.lineWidth = 2;
  rCtx.strokeStyle = 'rgb(200,200,200)';
  rCtx.lineWidth = 3;
  for (let i = 0; i <= tiles; i++) {
    const pos = i * tileSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(size, pos);
    ctx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(pos, 0);
    rCtx.lineTo(pos, size);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, pos);
    rCtx.lineTo(size, pos);
    rCtx.stroke();
  }

  return {
    map: finalizeColorTexture(colorCanvas, 4, 3, maxAnisotropy),
    roughnessMap: finalizeDataTexture(roughCanvas, 4, 3, maxAnisotropy),
  };
}

/**
 * Generates deep charcoal-obsidian Emperador marble for the central dance-floor inlay.
 */
export function createDarkMarbleTextureSet(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (!ctx || !rCtx) {
    return {
      map: new THREE.CanvasTexture(colorCanvas),
      roughnessMap: new THREE.CanvasTexture(roughCanvas),
    };
  }

  const rand = createSeededRandom(39481);

  // Dark luxurious marble matching #353039
  ctx.fillStyle = '#353039';
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = 'rgb(34,34,34)';
  rCtx.fillRect(0, 0, size, size);

  // Smoky mineral clouding
  for (let c = 0; c < 26; c++) {
    const gx = rand() * size;
    const gy = rand() * size;
    const gr = 48 + rand() * 145;
    const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    const tone =
      c % 2 === 0 ? 'rgba(74, 68, 84, 0.24)' : 'rgba(10, 9, 14, 0.36)';
    grad.addColorStop(0, tone);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  // Crisp ivory/silver marble veining
  for (let v = 0; v < 34; v++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    const steps = 8 + Math.floor(rand() * 14);
    for (let s = 0; s < steps; s++) {
      x += (rand() - 0.3) * 48;
      y += (rand() - 0.5) * 34;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      v % 4 === 0
        ? `rgba(214, 206, 222, ${0.24 + rand() * 0.18})`
        : `rgba(128, 120, 138, ${0.14 + rand() * 0.14})`;
    ctx.lineWidth = 0.65 + rand() * 2.0;
    ctx.stroke();
  }

  // Glossy slab grid seams
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 1.2;
  rCtx.strokeStyle = 'rgb(155,155,155)';
  rCtx.lineWidth = 2;
  const cells = 4;
  const step = size / cells;
  for (let i = 1; i < cells; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(i * step, 0);
    rCtx.lineTo(i * step, size);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, i * step);
    rCtx.lineTo(size, i * step);
    rCtx.stroke();
  }

  return {
    map: finalizeColorTexture(colorCanvas, 2, 1, maxAnisotropy),
    roughnessMap: finalizeDataTexture(roughCanvas, 2, 1, maxAnisotropy),
  };
}

/**
 * Generates matte charcoal-black ceiling texture accented with delicate starry pinlights
 * matching the dark circular ceiling surround seen in Astafyan Hall photographs.
 */
export function createDarkCeilingTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const rand = createSeededRandom(55109);

  // Dark chocolate charcoal ceiling matching #30262A
  ctx.fillStyle = '#30262A';
  ctx.fillRect(0, 0, size, size);

  // Subtle tonal depth so the ceiling isn't a dead flat polygon
  for (let i = 0; i < 20; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 60 + rand() * 140;
    const g = ctx.createRadialGradient(x, y, 4, x, y, r);
    g.addColorStop(0, 'rgba(54, 46, 62, 0.14)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  // Fine starry fiber-optic pinpoints visible in 01-Hall.jpg & 05-Stage.webp
  for (let s = 0; s < 160; s++) {
    const sx = rand() * size;
    const sy = rand() * size;
    const radius = 0.55 + rand() * 1.1;
    const alpha = 0.25 + rand() * 0.55;
    ctx.fillStyle =
      s % 5 === 0
        ? `rgba(255, 224, 178, ${alpha})`
        : `rgba(232, 226, 245, ${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  return finalizeColorTexture(canvas, 3, 2, maxAnisotropy);
}

/**
 * Generates radial pleated cream-ivory fabric texture for the ceremonial backdrop discs.
 */
export function createPleatedDiscTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const cx = size / 2;
  const cy = size / 2;
  ctx.fillStyle = '#EAE2D6';
  ctx.fillRect(0, 0, size, size);

  const rays = 72;
  for (let i = 0; i < rays; i++) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 0.5) / rays) * Math.PI * 2;
    const a2 = ((i + 1) / rays) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, size * 0.52, a0, a1);
    ctx.closePath();
    ctx.fillStyle = '#CFC5B6';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, size * 0.52, a1, a2);
    ctx.closePath();
    ctx.fillStyle = '#F2ECE2';
    ctx.fill();
  }

  // Soft center knot shadow
  const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 62);
  grad.addColorStop(0, 'rgba(110, 96, 80, 0.52)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates vertical sheer white curtain drapery texture matching the South wall
 * seen in 03-Florals.webp and 05-Stage.webp.
 */
export function createSheerCurtainTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const pleats = 14;
  const pW = width / pleats;
  for (let i = 0; i < pleats; i++) {
    const x = i * pW;
    const g = ctx.createLinearGradient(x, 0, x + pW, 0);
    g.addColorStop(0, '#B9B3AC');
    g.addColorStop(0.35, '#EAE6DF');
    g.addColorStop(0.7, '#D9D3CA');
    g.addColorStop(1, '#ADA79F');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, pW + 1, height);
  }

  // Subtle soft daylight glow toward upper half
  const vGrad = ctx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0, 'rgba(255, 250, 240, 0.14)');
  vGrad.addColorStop(0.65, 'rgba(255, 250, 240, 0.04)');
  vGrad.addColorStop(1, 'rgba(90, 82, 74, 0.22)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, width, height);

  return finalizeColorTexture(canvas, 2, 1, maxAnisotropy);
}

/**
 * Generates decorative arched window glazing with classical Art Deco mullions
 * closely matching 06-Arches.webp.
 */
export function createArchedWindowTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#E8E0D2');
  bg.addColorStop(0.42, '#F4EDE0');
  bg.addColorStop(1, '#CFC5B6');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Dark wrought-iron radial sunburst mullions
  ctx.strokeStyle = '#312A24';
  ctx.lineWidth = 6;

  const cx = width / 2;
  const cy = width / 2;
  const r = width / 2 - 4;
  for (let i = 0; i <= 8; i++) {
    const angle = Math.PI + (i / 8) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.56, Math.PI, 0);
  ctx.stroke();

  // Horizontal transom bar
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(width, cy);
  ctx.stroke();

  // Lower panes with vertical Art Deco filigree arches
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(width / 2, cy);
  ctx.lineTo(width / 2, height);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(54, 46, 38, 0.62)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(20, cy + 22, width / 2 - 30, height - cy - 42);
  ctx.strokeRect(width / 2 + 10, cy + 22, width / 2 - 30, height - cy - 42);

  // Ornate interior curves echoing the etched glass panels
  for (const px of [width * 0.27, width * 0.73]) {
    ctx.beginPath();
    ctx.arc(px, cy + 115, 28, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, cy + 185, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px, cy + 220);
    ctx.lineTo(px, height - 34);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates an understated rich burgundy/espresso stage LED screen matching 04-Tables.webp.
 */
export function createStageScreenTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 512;
  const height = 288;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createRadialGradient(
    width / 2,
    height / 2,
    24,
    width / 2,
    height / 2,
    width * 0.65,
  );
  grad.addColorStop(0, '#5A1B1E');
  grad.addColorStop(0.55, '#351215');
  grad.addColorStop(1, '#1A0B0B');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(227, 194, 142, 0.56)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  ctx.beginPath();
  ctx.arc(width / 2, height * 0.42, 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#E3C28E';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#FAF6EF';
  ctx.font = 'italic 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('A', width / 2, height * 0.43);

  ctx.fillStyle = '#E3C28E';
  ctx.font = '500 22px Georgia, serif';
  ctx.fillText('ASTAFYAN HALL', width / 2, height * 0.72);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a soft radial ambient contact shadow texture placed beneath banquet tables,
 * plinths, and stage edges to anchor furniture onto marble flooring.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.08,
    size / 2,
    size / 2,
    size * 0.5,
  );
  grad.addColorStop(0, 'rgba(28, 18, 10, 0.52)');
  grad.addColorStop(0.55, 'rgba(28, 18, 10, 0.24)');
  grad.addColorStop(0.84, 'rgba(28, 18, 10, 0.06)');
  grad.addColorStop(1, 'rgba(28, 18, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates subtle vertical drapery fold shading for round cream banquet table linens.
 */
export function createTableLinenTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const folds = 28;
  const fW = width / folds;
  for (let i = 0; i < folds; i++) {
    const x = i * fW;
    const g = ctx.createLinearGradient(x, 0, x + fW, 0);
    // Soft champagne linen #E3D4BA with natural fold shading
    g.addColorStop(0, '#C8B698');
    g.addColorStop(0.32, '#E8DAC2');
    g.addColorStop(0.66, '#DECFAF');
    g.addColorStop(1, '#BDA98B');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, fW + 1, height);
  }

  // Subtle horizontal weave lines
  ctx.strokeStyle = 'rgba(130, 110, 82, 0.08)';
  ctx.lineWidth = 1;
  for (let y = 0; y < height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Soft darkening toward tablecloth hem and bright crisp tabletop edge
  const vGrad = ctx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0, 'rgba(244, 234, 214, 0.34)');
  vGrad.addColorStop(0.5, 'rgba(227, 212, 186, 0.04)');
  vGrad.addColorStop(1, 'rgba(84, 66, 46, 0.34)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, width, height);

  return finalizeColorTexture(canvas, 1, 1, maxAnisotropy);
}

/**
 * Generates subtle warm cream woven upholstery texture (#E9DFCC) for banquet chairs.
 */
export function createFabricWeaveTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#E9DFCC';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 4) {
    ctx.fillStyle =
      y % 8 === 0 ? 'rgba(168, 150, 124, 0.14)' : 'rgba(255, 248, 236, 0.16)';
    ctx.fillRect(0, y, size, 2);
  }
  for (let x = 0; x < size; x += 4) {
    ctx.fillStyle =
      x % 8 === 0 ? 'rgba(154, 136, 112, 0.12)' : 'rgba(255, 248, 236, 0.12)';
    ctx.fillRect(x, 0, 2, size);
  }

  return finalizeColorTexture(canvas, 2, 2, maxAnisotropy);
}

/**
 * Generates elegant fluted ivory stone texture (#E8DFD0) for classical pilasters & columns.
 */
export function createColumnStoneTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 128;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  ctx.fillStyle = '#E8DFD0';
  ctx.fillRect(0, 0, width, height);

  const flutes = 5;
  const step = width / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * step;
    const g = ctx.createLinearGradient(x, 0, x + step, 0);
    g.addColorStop(0, '#EBE3D5');
    g.addColorStop(0.22, '#CEC3B0');
    g.addColorStop(0.55, '#E4DAC8');
    g.addColorStop(0.84, '#F0E9DC');
    g.addColorStop(1, '#DDD2BF');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, step + 1, height);
  }

  return finalizeColorTexture(canvas, 1, 1, maxAnisotropy);
}

/**
 * Generates rich warm taupe pleated drapery texture (#94847A) for stage & side curtains.
 */
export function createCurtainPleatTexture(
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 256;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const pleats = 16;
  const pW = width / pleats;
  for (let i = 0; i < pleats; i++) {
    const x = i * pW;
    const g = ctx.createLinearGradient(x, 0, x + pW, 0);
    g.addColorStop(0, '#6B5E56');
    g.addColorStop(0.32, '#A5958A');
    g.addColorStop(0.68, '#94847A');
    g.addColorStop(1, '#61554D');
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, pW + 1, height);
  }

  const vGrad = ctx.createLinearGradient(0, 0, 0, height);
  vGrad.addColorStop(0, 'rgba(54, 44, 38, 0.24)');
  vGrad.addColorStop(0.4, 'rgba(182, 168, 158, 0.08)');
  vGrad.addColorStop(1, 'rgba(42, 34, 28, 0.36)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, width, height);

  return finalizeColorTexture(canvas, 1, 1, maxAnisotropy);
}
