import type {
  CropRect,
  EditState,
  HealStroke,
  MaskAdjustments,
  MaskLayer,
  MaskType,
  TonePresetData,
} from '../types/editor';
import { applyColorProfilePixel, getColorProfile } from './profiles';

export const clamp = (v: number, a: number, b: number): number => (v < a ? a : v > b ? b : v);

const CEN = [0, 30, 60, 120, 180, 220, 275, 320];

export function createDefaultMaskAdjustments(): MaskAdjustments {
  return {
    exp: 0,
    con: 0,
    hi: 0,
    sh: 0,
    wh: 0,
    bl: 0,
    temp: 0,
    tint: 0,
    vib: 0,
    sat: 0,
    tex: 0,
    cla: 0,
    dh: 0,
    vig: 0,
    gr: 0,
    shp: 0,
    nr: 0,
    optVig: 0,
    optCa: 0,
  };
}

export function createMaskLayer(type: MaskType, name: string): MaskLayer {
  return {
    id: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type,
    name,
    visible: true,
    invert: false,
    mode: 'add',
    feather: 50,
    strokes: [],
    x1: 0.5,
    y1: 0.18,
    x2: 0.5,
    y2: 0.72,
    cx: 0.5,
    cy: 0.5,
    rx: 0.28,
    ry: 0.28,
    lumMin: type === 'luminance' ? 55 : 0,
    lumMax: 100,
    adj: createDefaultMaskAdjustments(),
  };
}

export function createDefaultCrop(): CropRect {
  return { x: 0, y: 0, w: 1, h: 1 };
}

export function createDefaultEdit(): EditState {
  return {
    exp: 0,
    con: 0,
    hi: 0,
    sh: 0,
    wh: 0,
    bl: 0,
    temp: 0,
    tint: 0,
    vib: 0,
    sat: 0,
    h: [0, 0, 0, 0, 0, 0, 0, 0],
    s: [0, 0, 0, 0, 0, 0, 0, 0],
    l: [0, 0, 0, 0, 0, 0, 0, 0],
    blurAmt: 0,
    blurMode: 'radial',
    blurX: 50,
    blurY: 50,
    blurSize: 28,
    blurFeather: 45,
    tex: 0,
    cla: 0,
    dh: 0,
    vig: 0,
    gr: 0,
    shp: 0,
    nr: 0,
    optVig: 0,
    optCa: 0,
    optDist: 0,
    profile: 'standard',
    profileAmt: 100,
    rot: 0,
    flip: 0,
    ang: 0,
    asp: 'o',
    aspLock: true,
    zoom: 1,
    crop: createDefaultCrop(),
    expand: false,
    perspV: 0,
    perspH: 0,
    geoDist: 0,
    geoScale: 100,
    offsetX: 0,
    offsetY: 0,
    masks: [],
    healStrokes: [],
  };
}

export function cloneEdit<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function mergeWithDefaultEdit(partial?: Partial<EditState> | null): EditState {
  const base = createDefaultEdit();
  if (!partial) return base;
  const copy = cloneEdit(partial);
  const masks: MaskLayer[] = Array.isArray(copy.masks)
    ? copy.masks.map((m) => ({
        ...createMaskLayer(m.type || 'radial', m.name || 'Mask'),
        ...m,
        adj: { ...createDefaultMaskAdjustments(), ...(m.adj || {}) },
        strokes: Array.isArray(m.strokes) ? m.strokes : [],
      }))
    : [];
  const healStrokes: HealStroke[] = Array.isArray(copy.healStrokes) ? copy.healStrokes : [];
  const crop: CropRect =
    copy.crop &&
    typeof copy.crop.x === 'number' &&
    typeof copy.crop.y === 'number' &&
    typeof copy.crop.w === 'number' &&
    typeof copy.crop.h === 'number'
      ? copy.crop
      : base.crop;

  return Object.assign(base, copy, {
    h: Array.isArray(copy.h) && copy.h.length === 8 ? copy.h : base.h,
    s: Array.isArray(copy.s) && copy.s.length === 8 ? copy.s : base.s,
    l: Array.isArray(copy.l) && copy.l.length === 8 ? copy.l : base.l,
    crop,
    masks,
    healStrokes,
  });
}

export function extractBaseGeo(state: EditState): EditState {
  const base = createDefaultEdit();
  base.rot = state.rot;
  base.flip = state.flip;
  base.ang = state.ang;
  base.asp = state.asp;
  base.aspLock = state.aspLock;
  base.zoom = state.zoom;
  base.crop = cloneEdit(state.crop);
  base.expand = state.expand;
  base.perspV = state.perspV;
  base.perspH = state.perspH;
  base.geoDist = state.geoDist;
  base.geoScale = state.geoScale;
  base.offsetX = state.offsetX;
  base.offsetY = state.offsetY;
  return base;
}

export function extractTone(state: EditState): TonePresetData {
  const copy = cloneEdit(state) as Partial<EditState>;
  delete copy.rot;
  delete copy.flip;
  delete copy.ang;
  delete copy.asp;
  delete copy.aspLock;
  delete copy.zoom;
  delete copy.crop;
  delete copy.expand;
  delete copy.perspV;
  delete copy.perspH;
  delete copy.geoDist;
  delete copy.geoScale;
  delete copy.offsetX;
  delete copy.offsetY;
  delete copy.masks;
  delete copy.healStrokes;
  return copy;
}

export function formatSliderValue(v: number): string {
  return Number.isInteger(+v) ? String(+v) : (+v).toFixed(2);
}

export async function decodeBitmap(blob: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(blob, { imageOrientation: 'from-image' });
  } catch {
    return await createImageBitmap(blob);
  }
}

export function downsample(src: ImageBitmap | HTMLCanvasElement, max: number): HTMLCanvasElement {
  const k = Math.min(1, max / Math.max(src.width, src.height));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(src.width * k));
  c.height = Math.max(1, Math.round(src.height * k));
  const x = c.getContext('2d');
  if (x) {
    x.imageSmoothingQuality = 'high';
    x.drawImage(src, 0, 0, c.width, c.height);
  }
  return c;
}

export function parseAspectRatio(asp: EditState['asp']): number | null {
  if (asp === 'o' || asp === 'free') return null;
  const parts = asp.split(':');
  if (parts.length !== 2) return null;
  const a = Number(parts[0]);
  const b = Number(parts[1]);
  return a > 0 && b > 0 ? a / b : null;
}

export function computeCropForAspect(
  imgW: number,
  imgH: number,
  asp: EditState['asp'],
): CropRect {
  const targetRatio = parseAspectRatio(asp);
  if (!targetRatio) return { x: 0, y: 0, w: 1, h: 1 };
  const imgRatio = imgW / Math.max(1, imgH);
  if (targetRatio > imgRatio) {
    const h = imgRatio / targetRatio;
    return { x: 0, y: (1 - h) / 2, w: 1, h };
  }
  const w = targetRatio / imgRatio;
  return { x: (1 - w) / 2, y: 0, w, h: 1 };
}

function sampleBilinear(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number,
  out: [number, number, number],
): void {
  const cx = clamp(x, 0, w - 1);
  const cy = clamp(y, 0, h - 1);
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;
  const i00 = (y0 * w + x0) * 4;
  const i10 = (y0 * w + x1) * 4;
  const i01 = (y1 * w + x0) * 4;
  const i11 = (y1 * w + x1) * 4;
  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;
  out[0] = data[i00] * w00 + data[i10] * w10 + data[i01] * w01 + data[i11] * w11;
  out[1] = data[i00 + 1] * w00 + data[i10 + 1] * w10 + data[i01 + 1] * w01 + data[i11 + 1] * w11;
  out[2] = data[i00 + 2] * w00 + data[i10 + 2] * w10 + data[i01 + 2] * w01 + data[i11 + 2] * w11;
}

/**
 * Pure pixel-level perspective + distortion + expand-fill transform for unit testing & canvas rendering.
 */
export function warpBufferWithGeometry(
  srcData: Uint8ClampedArray,
  sw: number,
  sh: number,
  ow: number,
  oh: number,
  g: Pick<
    EditState,
    'ang' | 'crop' | 'expand' | 'perspV' | 'perspH' | 'geoDist' | 'optDist' | 'geoScale' | 'offsetX' | 'offsetY' | 'zoom'
  >,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(ow * oh * 4);
  const oobMask = g.expand ? new Float32Array(ow * oh) : null;

  const rad = (g.ang * Math.PI) / 180;
  const cosA = Math.cos(-rad);
  const sinA = Math.sin(-rad);
  const pv = (g.perspV / 100) * 0.35;
  const ph = (g.perspH / 100) * 0.35;
  const distK = ((g.geoDist + g.optDist) / 100) * 0.32;
  const scale = Math.max(0.25, (g.geoScale / 100) * Math.max(0.5, g.zoom));
  const offX = g.offsetX / 100;
  const offY = g.offsetY / 100;
  const crop = g.crop;

  // Auto-cover factor when rotating without expand so corners don't show black triangles
  const autoCover =
    !g.expand && g.ang !== 0
      ? Math.max(
          (sw * Math.abs(Math.cos(rad)) + sh * Math.abs(Math.sin(rad))) / Math.max(1, sw),
          (sw * Math.abs(Math.sin(rad)) + sh * Math.abs(Math.cos(rad))) / Math.max(1, sh),
          1,
        )
      : 1;

  const totalScale = scale * autoCover;
  const tmp: [number, number, number] = [0, 0, 0];

  for (let y = 0; y < oh; y++) {
    const ny = (y + 0.5) / oh;
    // Map output pixel into normalized crop space
    const cyNorm = crop.y + ny * crop.h - 0.5;

    for (let x = 0; x < ow; x++) {
      const nx = (x + 0.5) / ow;
      const cxNorm = crop.x + nx * crop.w - 0.5;

      // Apply offset & scale
      let u = (cxNorm - offX) / totalScale;
      let v = (cyNorm - offY) / totalScale;

      // Apply vertical & horizontal keystone perspective
      if (pv !== 0 || ph !== 0) {
        const denom = Math.max(0.25, 1 + pv * v * 2 + ph * u * 2);
        u = u / denom;
        v = v / denom;
      }

      // Apply radial barrel/pincushion distortion (geometry + optics)
      if (distK !== 0) {
        const r2 = u * u + v * v;
        const factor = 1 + distK * r2 * 2.2;
        u *= factor;
        v *= factor;
      }

      // Apply fine rotation in pixel-aspect space
      const pxRel = u * sw;
      const pyRel = v * sh;
      const rx = pxRel * cosA - pyRel * sinA + sw / 2;
      const ry = pxRel * sinA + pyRel * cosA + sh / 2;

      const idx = (y * ow + x) * 4;
      const outside = rx < 0 || rx > sw - 1 || ry < 0 || ry > sh - 1;

      if (!outside) {
        sampleBilinear(srcData, sw, sh, rx, ry, tmp);
        out[idx] = tmp[0];
        out[idx + 1] = tmp[1];
        out[idx + 2] = tmp[2];
        out[idx + 3] = 255;
      } else if (g.expand) {
        // Edge pixel extension
        sampleBilinear(srcData, sw, sh, rx, ry, tmp);
        out[idx] = tmp[0];
        out[idx + 1] = tmp[1];
        out[idx + 2] = tmp[2];
        out[idx + 3] = 255;
        if (oobMask) {
          const dx = rx < 0 ? -rx : rx > sw - 1 ? rx - (sw - 1) : 0;
          const dy = ry < 0 ? -ry : ry > sh - 1 ? ry - (sh - 1) : 0;
          const distPx = Math.hypot(dx, dy);
          oobMask[y * ow + x] = clamp(distPx / Math.max(6, Math.min(ow, oh) * 0.04), 0.15, 1);
        }
      } else {
        out[idx] = 10;
        out[idx + 1] = 24;
        out[idx + 2] = 19;
        out[idx + 3] = 255;
      }
    }
  }

  // On-device Expand fill finishing: blur + subtle matching grain ONLY on out-of-bounds areas
  if (g.expand && oobMask) {
    let anyOob = false;
    for (let i = 0; i < oobMask.length; i++) {
      if (oobMask[i] > 0) {
        anyOob = true;
        break;
      }
    }
    if (anyOob) {
      const blurR = Math.max(3, Math.round(Math.min(ow, oh) * 0.025));
      const blurred1 = boxBlur(out, ow, oh, blurR);
      const blurred2 = boxBlur(blurred1, ow, oh, Math.max(2, Math.round(blurR * 0.7)));
      // Deterministic lightweight hash noise for authentic film grain texture
      for (let i = 0; i < oobMask.length; i++) {
        const m = oobMask[i];
        if (m <= 0) continue;
        const o = i * 4;
        const seed = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        const grain = ((seed - Math.floor(seed)) - 0.5) * 14 * m;
        for (let c = 0; c < 3; c++) {
          const mixed = out[o + c] * (1 - m) + blurred2[o + c] * m + grain;
          out[o + c] = clamp(mixed, 0, 255);
        }
      }
    }
  }

  return out;
}

export function applyGeometry(
  src: ImageBitmap | HTMLCanvasElement,
  g: EditState,
  max: number,
  skipCrop = false,
): HTMLCanvasElement {
  // Step 1: Rotate 90° steps and horizontal flip cleanly on an intermediate canvas
  const sw0 = src.width;
  const sh0 = src.height;
  const oddRot = g.rot % 2 === 1;
  const rotW = oddRot ? sh0 : sw0;
  const rotH = oddRot ? sw0 : sh0;

  const baseScale = Math.min(1, max / Math.max(rotW, rotH));
  const interW = Math.max(1, Math.round(rotW * baseScale));
  const interH = Math.max(1, Math.round(rotH * baseScale));

  const inter = document.createElement('canvas');
  inter.width = interW;
  inter.height = interH;
  const ix = inter.getContext('2d', { willReadFrequently: true });
  if (ix) {
    ix.imageSmoothingQuality = 'high';
    ix.translate(interW / 2, interH / 2);
    ix.rotate((g.rot * Math.PI) / 2);
    ix.scale(g.flip ? -baseScale : baseScale, baseScale);
    ix.drawImage(src, -sw0 / 2, -sh0 / 2);
  }

  const effectiveCrop = skipCrop ? createDefaultCrop() : g.crop;
  const needsWarp =
    g.ang !== 0 ||
    g.perspV !== 0 ||
    g.perspH !== 0 ||
    g.geoDist !== 0 ||
    g.optDist !== 0 ||
    g.geoScale !== 100 ||
    g.offsetX !== 0 ||
    g.offsetY !== 0 ||
    g.zoom !== 1 ||
    g.expand ||
    effectiveCrop.x !== 0 ||
    effectiveCrop.y !== 0 ||
    effectiveCrop.w !== 1 ||
    effectiveCrop.h !== 1;

  if (!needsWarp || !ix) {
    return inter;
  }

  const rawOutW = Math.max(1, Math.round(interW * Math.max(0.08, effectiveCrop.w)));
  const rawOutH = Math.max(1, Math.round(interH * Math.max(0.08, effectiveCrop.h)));
  const outScale = Math.min(1, max / Math.max(rawOutW, rawOutH));
  const ow = Math.max(1, Math.round(rawOutW * outScale));
  const oh = Math.max(1, Math.round(rawOutH * outScale));

  const srcImg = ix.getImageData(0, 0, interW, interH);
  const warped = warpBufferWithGeometry(srcImg.data, interW, interH, ow, oh, {
    ang: g.ang,
    crop: effectiveCrop,
    expand: g.expand,
    perspV: g.perspV,
    perspH: g.perspH,
    geoDist: g.geoDist,
    optDist: g.optDist,
    geoScale: g.geoScale,
    offsetX: g.offsetX,
    offsetY: g.offsetY,
    zoom: g.zoom,
  });

  const outCv = document.createElement('canvas');
  outCv.width = ow;
  outCv.height = oh;
  const ox = outCv.getContext('2d', { willReadFrequently: true });
  if (ox) {
    ox.putImageData(new ImageData(new Uint8ClampedArray(warped.buffer as ArrayBuffer), ow, oh), 0, 0);
  }
  return outCv;
}

/**
 * Real on-device Sobel gradient orientation detector to straighten tilted horizons/verticals.
 */
export function detectAutoStraightenAngleFromPixels(
  data: Uint8ClampedArray,
  w: number,
  h: number,
): number {
  if (w < 8 || h < 8) return 0;
  // Pre-smooth to remove pixel stair-stepping and high-frequency sensor noise
  const smooth = boxBlur(data, w, h, 2);
  // Histogram from -20° to +20° in 0.5° bins (81 bins)
  const bins = new Float64Array(81);
  const lum = (x: number, y: number) => {
    const o = (y * w + x) * 4;
    return 0.299 * smooth[o] + 0.587 * smooth[o + 1] + 0.114 * smooth[o + 2];
  };

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const gx =
        -lum(x - 1, y - 1) +
        lum(x + 1, y - 1) -
        2 * lum(x - 1, y) +
        2 * lum(x + 1, y) -
        lum(x - 1, y + 1) +
        lum(x + 1, y + 1);
      const gy =
        -lum(x - 1, y - 1) -
        2 * lum(x, y - 1) -
        lum(x + 1, y - 1) +
        lum(x - 1, y + 1) +
        2 * lum(x, y + 1) +
        lum(x + 1, y + 1);
      const mag = Math.hypot(gx, gy);
      if (mag < 28) continue;

      // Edge line direction is perpendicular to gradient
      let deg = (Math.atan2(gy, gx) * 180) / Math.PI;
      // Fold modulo 90° into [-45°, +45°]
      deg = ((deg % 90) + 135) % 90 - 45;
      if (deg >= -20 && deg <= 20) {
        const binIdx = Math.round((deg + 20) * 2);
        if (binIdx >= 0 && binIdx < bins.length) {
          bins[binIdx] += mag;
        }
      }
    }
  }

  let bestBin = 40;
  let bestWeight = 0;
  for (let i = 0; i < bins.length; i++) {
    // Small 3-bin smoothing
    const wSum = bins[i] + (bins[i - 1] || 0) * 0.5 + (bins[i + 1] || 0) * 0.5;
    if (wSum > bestWeight) {
      bestWeight = wSum;
      bestBin = i;
    }
  }
  if (bestWeight < 100) return 0;
  const detectedTilt = bestBin / 2 - 20;
  // Corrective rotation opposes the detected tilt
  return +clamp(-detectedTilt, -20, 20).toFixed(2);
}

export function detectAutoStraightenAngle(src: ImageBitmap | HTMLCanvasElement): number {
  const small = downsample(src, 220);
  const ctx = small.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 0;
  const img = ctx.getImageData(0, 0, small.width, small.height);
  return detectAutoStraightenAngleFromPixels(img.data, small.width, small.height);
}

export function boxBlur(
  s: Uint8ClampedArray,
  w: number,
  h: number,
  r: number,
): Uint8ClampedArray {
  const rad = Math.max(1, Math.round(r));
  const n = 2 * rad + 1;
  const t = new Uint8ClampedArray(s.length);
  const o = new Uint8ClampedArray(s.length);
  const cl = (i: number, m: number) => (i < 0 ? 0 : i >= m ? m - 1 : i);

  for (let y = 0; y < h; y++) {
    for (let c = 0; c < 3; c++) {
      let a = 0;
      const rw = y * w;
      for (let i = -rad; i <= rad; i++) a += s[(rw + cl(i, w)) * 4 + c];
      for (let x = 0; x < w; x++) {
        t[(rw + x) * 4 + c] = a / n;
        a += s[(rw + cl(x + rad + 1, w)) * 4 + c] - s[(rw + cl(x - rad, w)) * 4 + c];
      }
    }
  }
  for (let x = 0; x < w; x++) {
    for (let c = 0; c < 3; c++) {
      let a = 0;
      for (let i = -rad; i <= rad; i++) a += t[(cl(i, h) * w + x) * 4 + c];
      for (let y = 0; y < h; y++) {
        o[(y * w + x) * 4 + c] = a / n;
        a += t[(cl(y + rad + 1, h) * w + x) * 4 + c] - t[(cl(y - rad, h) * w + x) * 4 + c];
      }
    }
  }
  return o;
}

/**
 * Non-destructive on-device Remove tool:
 * - Heal: patch-based texture synthesis sampling clean annular surrounding pixels + boundary luminance match.
 * - Clone: feathered stamping from chosen source point.
 */
export function applyRemoveStrokes(
  p: Uint8ClampedArray,
  w: number,
  h: number,
  strokes: HealStroke[],
): void {
  if (!strokes.length) return;
  const minDim = Math.min(w, h);

  for (const stroke of strokes) {
    if (!stroke.points.length) continue;
    const radius = Math.max(3, (stroke.size / 100) * minDim * 0.14);
    const radius2 = radius * radius;
    const snap = p.slice();

    // Compute tight bounding box for this stroke
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    const ptsPx = stroke.points.map(([nx, ny]) => {
      const px = nx * w;
      const py = ny * h;
      minX = Math.min(minX, px - radius - 2);
      maxX = Math.max(maxX, px + radius + 2);
      minY = Math.min(minY, py - radius - 2);
      maxY = Math.max(maxY, py + radius + 2);
      return [px, py] as [number, number];
    });

    const bx0 = Math.max(0, Math.floor(minX));
    const bx1 = Math.min(w - 1, Math.ceil(maxX));
    const by0 = Math.max(0, Math.floor(minY));
    const by1 = Math.min(h - 1, Math.ceil(maxY));
    const bw = bx1 - bx0 + 1;
    const bh = by1 - by0 + 1;
    if (bw <= 0 || bh <= 0) continue;

    // Build feathered stroke coverage alpha map in local bbox
    const mask = new Float32Array(bw * bh);
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        let minD2 = Infinity;
        for (let k = 0; k < ptsPx.length; k++) {
          const dx = x - ptsPx[k][0];
          const dy = y - ptsPx[k][1];
          const d2 = dx * dx + dy * dy;
          if (d2 < minD2) minD2 = d2;
        }
        if (minD2 < radius2) {
          const dist = Math.sqrt(minD2) / radius;
          const feather = dist < 0.65 ? 1 : 1 - (dist - 0.65) / 0.35;
          mask[(y - by0) * bw + (x - bx0)] = feather * feather * (3 - 2 * feather);
        }
      }
    }

    if (stroke.mode === 'clone') {
      const startPt = ptsPx[0];
      const srcPt: [number, number] = stroke.source
        ? [stroke.source[0] * w, stroke.source[1] * h]
        : [clamp(startPt[0] - radius * 2.2, 0, w - 1), clamp(startPt[1] - radius * 2.2, 0, h - 1)];
      const dx = srcPt[0] - startPt[0];
      const dy = srcPt[1] - startPt[1];
      const sample: [number, number, number] = [0, 0, 0];

      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const a = mask[(y - by0) * bw + (x - bx0)];
          if (a <= 0.001) continue;
          sampleBilinear(snap, w, h, x + dx, y + dy, sample);
          const o = (y * w + x) * 4;
          p[o] = snap[o] * (1 - a) + sample[0] * a;
          p[o + 1] = snap[o + 1] * (1 - a) + sample[1] * a;
          p[o + 2] = snap[o + 2] * (1 - a) + sample[2] * a;
        }
      }
    } else {
      // Heal mode: find best matching clean offset patch outside the stroke + annular luminance blend
      const cx = (bx0 + bx1) / 2;
      const cy = (by0 + by1) / 2;
      const offsetDist = Math.max(radius * 1.45, Math.min(bw, bh) * 0.65 + 4);
      const dirs = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
        [-0.707, -0.707],
        [0.707, -0.707],
        [-0.707, 0.707],
        [0.707, 0.707],
      ];

      // Measure border average RGB around the stroke
      let borderR = 0;
      let borderG = 0;
      let borderB = 0;
      let borderN = 0;
      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const a = mask[(y - by0) * bw + (x - bx0)];
          if (a > 0.02 && a < 0.45) {
            const o = (y * w + x) * 4;
            borderR += snap[o];
            borderG += snap[o + 1];
            borderB += snap[o + 2];
            borderN++;
          }
        }
      }
      if (borderN > 0) {
        borderR /= borderN;
        borderG /= borderN;
        borderB /= borderN;
      }

      // Pick the candidate direction whose patch stays in-bounds and best matches border color
      let bestDx = offsetDist;
      let bestDy = 0;
      let bestScore = Infinity;

      for (const [ux, uy] of dirs) {
        const cdx = ux * offsetDist;
        const cdy = uy * offsetDist;
        const sx = cx + cdx;
        const sy = cy + cdy;
        if (sx < 2 || sx > w - 3 || sy < 2 || sy > h - 3) continue;
        const so = (Math.round(sy) * w + Math.round(sx)) * 4;
        const score =
          Math.abs(snap[so] - borderR) +
          Math.abs(snap[so + 1] - borderG) +
          Math.abs(snap[so + 2] - borderB);
        if (score < bestScore) {
          bestScore = score;
          bestDx = cdx;
          bestDy = cdy;
        }
      }

      // Compute candidate patch average for seamless Poisson-style luminance/color matching
      let patchR = 0;
      let patchG = 0;
      let patchB = 0;
      let patchN = 0;
      const sample: [number, number, number] = [0, 0, 0];
      for (let y = by0; y <= by1; y += 2) {
        for (let x = bx0; x <= bx1; x += 2) {
          if (mask[(y - by0) * bw + (x - bx0)] > 0.3) {
            sampleBilinear(snap, w, h, x + bestDx, y + bestDy, sample);
            patchR += sample[0];
            patchG += sample[1];
            patchB += sample[2];
            patchN++;
          }
        }
      }
      const corrR = borderN > 0 && patchN > 0 ? (borderR - patchR / patchN) * 0.65 : 0;
      const corrG = borderN > 0 && patchN > 0 ? (borderG - patchG / patchN) * 0.65 : 0;
      const corrB = borderN > 0 && patchN > 0 ? (borderB - patchB / patchN) * 0.65 : 0;

      for (let y = by0; y <= by1; y++) {
        for (let x = bx0; x <= bx1; x++) {
          const a = mask[(y - by0) * bw + (x - bx0)];
          if (a <= 0.001) continue;
          sampleBilinear(snap, w, h, x + bestDx, y + bestDy, sample);
          const hr = clamp(sample[0] + corrR, 0, 255);
          const hg = clamp(sample[1] + corrG, 0, 255);
          const hb = clamp(sample[2] + corrB, 0, 255);
          const o = (y * w + x) * 4;
          p[o] = snap[o] * (1 - a) + hr * a;
          p[o + 1] = snap[o + 1] * (1 - a) + hg * a;
          p[o + 2] = snap[o + 2] * (1 - a) + hb * a;
        }
      }
    }
  }
}

/**
 * Chromatic aberration removal: radial R/B channel realignment + purple/green fringe desaturation.
 */
function applyChromaticAberrationFix(
  p: Uint8ClampedArray,
  w: number,
  h: number,
  amount: number,
): void {
  if (amount <= 0) return;
  const k = (amount / 100) * 0.0065;
  const snap = p.slice();
  const cx = w / 2;
  const cy = h / 2;
  const rTmp: [number, number, number] = [0, 0, 0];
  const bTmp: [number, number, number] = [0, 0, 0];

  for (let y = 0; y < h; y++) {
    const dy = y - cy;
    for (let x = 0; x < w; x++) {
      const dx = x - cx;
      const o = (y * w + x) * 4;
      sampleBilinear(snap, w, h, cx + dx * (1 - k), cy + dy * (1 - k), rTmp);
      sampleBilinear(snap, w, h, cx + dx * (1 + k), cy + dy * (1 + k), bTmp);
      let r = rTmp[0];
      const g = snap[o + 1];
      let b = bTmp[2];

      // Suppress high-chroma purple/magenta edge fringing
      const fringe = Math.min(r, b) - g;
      if (fringe > 24) {
        const pull = clamp((fringe - 24) / 90, 0, 1) * (amount / 100) * 0.7;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        r = r + (lum - r) * pull;
        b = b + (lum - b) * pull;
      }

      p[o] = r;
      p[o + 1] = g;
      p[o + 2] = b;
    }
  }
}

/**
 * Lens Blur: real radial or linear focus zone with smoothstep feathering & 2-pass Gaussian-like blur.
 */
function applyLensBlur(p: Uint8ClampedArray, w: number, h: number, S: EditState): void {
  if (S.blurAmt <= 0) return;
  const sc = Math.max(w, h) / 1000;
  const r1 = Math.max(1, Math.round((S.blurAmt / 100) * 14 * sc));
  const pass1 = boxBlur(p, w, h, r1);
  const blurred = boxBlur(pass1, w, h, Math.max(1, Math.round(r1 * 0.7)));

  const cx = S.blurX / 100;
  const cy = S.blurY / 100;
  const size = Math.max(0.03, S.blurSize / 100);
  const feather = Math.max(0.04, (S.blurFeather / 100) * 0.45);
  const aspect = w / Math.max(1, h);

  for (let y = 0; y < h; y++) {
    const ny = (y + 0.5) / h;
    for (let x = 0; x < w; x++) {
      const nx = (x + 0.5) / w;
      let dist: number;
      if (S.blurMode === 'linear') {
        dist = Math.abs(ny - cy);
      } else {
        const dx = (nx - cx) * aspect;
        const dy = ny - cy;
        dist = Math.hypot(dx, dy);
      }
      const t = clamp((dist - size) / feather, 0, 1);
      const blurWeight = t * t * (3 - 2 * t);
      if (blurWeight <= 0.001) continue;
      const o = (y * w + x) * 4;
      p[o] = p[o] + (blurred[o] - p[o]) * blurWeight;
      p[o + 1] = p[o + 1] + (blurred[o + 1] - p[o + 1]) * blurWeight;
      p[o + 2] = p[o + 2] + (blurred[o + 2] - p[o + 2]) * blurWeight;
    }
  }
}

export function computeMaskAlphaMap(
  mask: MaskLayer,
  p: Uint8ClampedArray,
  w: number,
  h: number,
): Float32Array {
  const alpha = new Float32Array(w * h);
  const feather01 = Math.max(0.02, mask.feather / 100);

  if (mask.type === 'brush') {
    const minDim = Math.min(w, h);
    for (const stroke of mask.strokes) {
      const rad = Math.max(3, (stroke.size / 100) * minDim * 0.16);
      const rad2 = rad * rad;
      const softStart = clamp(1 - feather01 * 0.85, 0.05, 0.95);
      for (const [nx, ny] of stroke.points) {
        const px = nx * w;
        const py = ny * h;
        const x0 = Math.max(0, Math.floor(px - rad));
        const x1 = Math.min(w - 1, Math.ceil(px + rad));
        const y0 = Math.max(0, Math.floor(py - rad));
        const y1 = Math.min(h - 1, Math.ceil(py + rad));
        for (let y = y0; y <= y1; y++) {
          const dy = y - py;
          for (let x = x0; x <= x1; x++) {
            const dx = x - px;
            const d2 = dx * dx + dy * dy;
            if (d2 >= rad2) continue;
            const d = Math.sqrt(d2) / rad;
            const falloff =
              d <= softStart ? 1 : 1 - (d - softStart) / Math.max(0.01, 1 - softStart);
            const strength = falloff * falloff * (3 - 2 * falloff);
            const idx = y * w + x;
            if (stroke.op === 'subtract') {
              alpha[idx] = Math.max(0, alpha[idx] - strength);
            } else {
              alpha[idx] = Math.max(alpha[idx], strength);
            }
          }
        }
      }
    }
  } else if (mask.type === 'linear') {
    const dx = mask.x2 - mask.x1;
    const dy = mask.y2 - mask.y1;
    const len2 = Math.max(1e-4, dx * dx + dy * dy);
    const soft = 0.2 + feather01 * 0.8;
    for (let y = 0; y < h; y++) {
      const ny = (y + 0.5) / h;
      for (let x = 0; x < w; x++) {
        const nx = (x + 0.5) / w;
        const proj = ((nx - mask.x1) * dx + (ny - mask.y1) * dy) / len2;
        const centered = (proj - 0.5) / soft + 0.5;
        const t = clamp(1 - centered, 0, 1);
        alpha[y * w + x] = t * t * (3 - 2 * t);
      }
    }
  } else if (mask.type === 'radial') {
    const rx = Math.max(0.03, mask.rx);
    const ry = Math.max(0.03, mask.ry);
    const inner = clamp(1 - feather01 * 0.9, 0.05, 0.95);
    for (let y = 0; y < h; y++) {
      const dy = ((y + 0.5) / h - mask.cy) / ry;
      for (let x = 0; x < w; x++) {
        const dx = ((x + 0.5) / w - mask.cx) / rx;
        const d = Math.hypot(dx, dy);
        const t = clamp(1 - (d - inner) / Math.max(0.02, 1 - inner), 0, 1);
        alpha[y * w + x] = t * t * (3 - 2 * t);
      }
    }
  } else if (mask.type === 'luminance') {
    const lo = Math.min(mask.lumMin, mask.lumMax) / 100;
    const hi = Math.max(mask.lumMin, mask.lumMax) / 100;
    const band = Math.max(0.03, feather01 * 0.25);
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      const lum = (0.2126 * p[o] + 0.7152 * p[o + 1] + 0.0722 * p[o + 2]) / 255;
      const up = clamp((lum - (lo - band)) / band, 0, 1);
      const down = clamp((hi + band - lum) / band, 0, 1);
      const a = Math.min(up, down);
      alpha[i] = a * a * (3 - 2 * a);
    }
  }

  if (mask.invert) {
    for (let i = 0; i < alpha.length; i++) {
      alpha[i] = 1 - alpha[i];
    }
  }
  return alpha;
}

function hasMaskAdjustment(adj: MaskAdjustments): boolean {
  return (
    adj.exp !== 0 ||
    adj.con !== 0 ||
    adj.hi !== 0 ||
    adj.sh !== 0 ||
    adj.wh !== 0 ||
    adj.bl !== 0 ||
    adj.temp !== 0 ||
    adj.tint !== 0 ||
    adj.vib !== 0 ||
    adj.sat !== 0 ||
    adj.tex !== 0 ||
    adj.cla !== 0 ||
    adj.dh !== 0 ||
    adj.vig !== 0 ||
    adj.gr !== 0 ||
    adj.shp !== 0 ||
    adj.nr !== 0 ||
    adj.optVig !== 0 ||
    adj.optCa !== 0
  );
}

function applyMaskLayers(
  p: Uint8ClampedArray,
  w: number,
  h: number,
  masks: MaskLayer[],
  overlayMaskId: string | null,
): void {
  if (!masks.length) return;
  const sm = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const sc = Math.max(w, h) / 1280;

  for (const mask of masks) {
    if (!mask.visible) continue;
    const isOverlay = overlayMaskId === mask.id;
    const activeAdj = hasMaskAdjustment(mask.adj);
    if (!activeAdj && !isOverlay) continue;

    const alpha = computeMaskAlphaMap(mask, p, w, h);

    if (activeAdj) {
      const adj = mask.adj;
      const sign = mask.mode === 'subtract' ? -1 : 1;
      const local = p.slice();

      // Local Detail / Effects spatial filters when needed
      if (adj.nr > 0) {
        const b = boxBlur(local, w, h, Math.max(1, Math.round(2 * sc)));
        const k = adj.nr / 100;
        for (let i = 0; i < local.length; i += 4) {
          for (let c = 0; c < 3; c++) local[i + c] = local[i + c] + k * (b[i + c] - local[i + c]);
        }
      }
      if (adj.tex !== 0) {
        const b = boxBlur(local, w, h, Math.max(1, Math.round(3 * sc)));
        const k = (adj.tex / 100) * 1.4 * sign;
        for (let i = 0; i < local.length; i += 4) {
          for (let c = 0; c < 3; c++) local[i + c] = clamp(local[i + c] + k * (local[i + c] - b[i + c]), 0, 255);
        }
      }
      if (adj.cla !== 0) {
        const b = boxBlur(local, w, h, Math.max(1, Math.round(10 * sc)));
        const k = (adj.cla / 100) * 1.1 * sign;
        for (let i = 0; i < local.length; i += 4) {
          for (let c = 0; c < 3; c++) local[i + c] = clamp(local[i + c] + k * (local[i + c] - b[i + c]), 0, 255);
        }
      }
      if (adj.shp > 0) {
        const b = boxBlur(local, w, h, Math.max(1, Math.round(1 * sc)));
        const k = (adj.shp / 100) * 1.8;
        for (let i = 0; i < local.length; i += 4) {
          for (let c = 0; c < 3; c++) local[i + c] = clamp(local[i + c] + k * (local[i + c] - b[i + c]), 0, 255);
        }
      }
      if (adj.optCa > 0) {
        applyChromaticAberrationFix(local, w, h, adj.optCa);
      }

      const E = 2 ** (adj.exp * sign);
      const T = (adj.temp / 100) * sign;
      const Ti = (adj.tint / 100) * sign;
      const C = 1 + (adj.con / 100) * 0.8 * sign;
      const Dh = (adj.dh / 100) * sign;
      const V = (adj.vib / 100) * sign;
      const SA = (adj.sat / 100) * sign + Dh * 0.2;
      const Vg = ((adj.vig + adj.optVig) / 100) * sign;
      const G = (adj.gr / 100) * 0.25;
      const sh = (adj.sh / 100) * 0.35 * sign;
      const hi = (adj.hi / 100) * 0.35 * sign;
      const wh = (adj.wh / 100) * 0.25 * sign;
      const bl = (adj.bl / 100) * 0.25 * sign;

      for (let i = 0, n = w * h; i < n; i++) {
        const a = alpha[i];
        if (a <= 0.001) continue;
        const o = i * 4;
        let r = (local[o] / 255) * E;
        let g = (local[o + 1] / 255) * E;
        let b = (local[o + 2] / 255) * E;

        r *= 1 + T * 0.25 + Ti * 0.05;
        b *= 1 - T * 0.25 + Ti * 0.05;
        g *= 1 - Ti * 0.2;

        let L = clamp(0.2126 * r + 0.7152 * g + 0.0722 * b, 0, 1);
        const tone = sh * (1 - L) * (1 - L) + hi * L * L + wh * sm(0.55, 1, L) + bl * (1 - sm(0, 0.45, L));
        r += tone;
        g += tone;
        b += tone;

        r = (r - 0.5) * C + 0.5;
        g = (g - 0.5) * C + 0.5;
        b = (b - 0.5) * C + 0.5;

        if (Dh) {
          const k = 1 + 0.4 * Dh;
          const z = 0.1 * Dh;
          r = (r - z) * k;
          g = (g - z) * k;
          b = (b - z) * k;
        }

        L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const f = Math.max(0, 1 + SA + V * (1 - clamp(Math.max(r, g, b) - Math.min(r, g, b), 0, 1)));
        r = L + (r - L) * f;
        g = L + (g - L) * f;
        b = L + (b - L) * f;

        if (Vg) {
          const px = (i % w) / w - 0.5;
          const py = ((i / w) | 0) / h - 0.5;
          const m = Math.pow((px * px + py * py) * 2, 1.2);
          if (Vg < 0) {
            const k = 1 + Vg * 0.9 * m;
            r *= k;
            g *= k;
            b *= k;
          } else {
            const k = Vg * 0.6 * m;
            r += (1 - r) * k;
            g += (1 - g) * k;
            b += (1 - b) * k;
          }
        }
        if (G) {
          const n2 = (Math.random() - 0.5) * G;
          r += n2;
          g += n2;
          b += n2;
        }

        const nr = clamp(r, 0, 1) * 255;
        const ng = clamp(g, 0, 1) * 255;
        const nb = clamp(b, 0, 1) * 255;
        p[o] = p[o] + (nr - p[o]) * a;
        p[o + 1] = p[o + 1] + (ng - p[o + 1]) * a;
        p[o + 2] = p[o + 2] + (nb - p[o + 2]) * a;
      }
    }

    // Optional visual ruby tint overlay while editing mask
    if (isOverlay) {
      for (let i = 0, n = w * h; i < n; i++) {
        const a = alpha[i] * 0.42;
        if (a <= 0.005) continue;
        const o = i * 4;
        p[o] = p[o] * (1 - a) + 210 * a;
        p[o + 1] = p[o + 1] * (1 - a) + 60 * a;
        p[o + 2] = p[o + 2] * (1 - a) + 74 * a;
      }
    }
  }
}

export function processPixelBuffer(
  p: Uint8ClampedArray,
  w: number,
  h: number,
  S: EditState,
  wantHistogram = false,
  overlayMaskId: string | null = null,
): Uint32Array | null {
  // 1. Non-destructive Heal / Clone strokes
  if (S.healStrokes && S.healStrokes.length > 0) {
    applyRemoveStrokes(p, w, h, S.healStrokes);
  }

  // 2. Chromatic aberration removal (Optics)
  if (S.optCa > 0) {
    applyChromaticAberrationFix(p, w, h, S.optCa);
  }

  // 3. Detail & spatial filters (NR, Texture, Clarity, Sharpening)
  const sc = Math.max(w, h) / 1280;
  const R = Math.round;

  const usm = (r: number, a: number) => {
    const o = p.slice();
    const b = boxBlur(o, w, h, Math.max(1, R(r * sc)));
    for (let i = 0; i < o.length; i += 4) {
      for (let k = 0; k < 3; k++) {
        p[i + k] = o[i + k] + a * (o[i + k] - b[i + k]);
      }
    }
  };

  if (S.nr) {
    const o = p.slice();
    const b = boxBlur(o, w, h, Math.max(1, R(2 * sc)));
    const a = S.nr / 100;
    for (let i = 0; i < o.length; i += 4) {
      for (let k = 0; k < 3; k++) {
        p[i + k] = o[i + k] + a * (b[i + k] - o[i + k]);
      }
    }
  }
  if (S.tex) usm(3, (S.tex / 100) * 1.5);
  if (S.cla) usm(12, (S.cla / 100) * 1.2);
  if (S.shp) usm(1, (S.shp / 100) * 2);

  // 4. Global Light, Color, HSL Mix, Profile, Vignette & Optics Vignette, Grain
  const E = 2 ** S.exp;
  const T = S.temp / 100;
  const Ti = S.tint / 100;
  const C = 1 + (S.con / 100) * 0.8;
  const Dh = S.dh / 100;
  const V = S.vib / 100;
  const SA = S.sat / 100 + Dh * 0.2;
  const Vg = S.vig / 100;
  const OptVg = S.optVig / 100;
  const G = (S.gr / 100) * 0.25;
  const sh = (S.sh / 100) * 0.35;
  const hi = (S.hi / 100) * 0.35;
  const wh = (S.wh / 100) * 0.25;
  const bl = (S.bl / 100) * 0.25;
  const hsl = [...S.h, ...S.s, ...S.l].some((v) => v);
  const activeProfile = getColorProfile(S.profile);
  const profAmt = activeProfile.id === 'standard' ? 0 : clamp(S.profileAmt / 100, 0, 1);
  const Q: [number, number, number] = [0, 0, 0];
  const POut: [number, number, number] = [0, 0, 0];

  const sm = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };

  function mix(r: number, g: number, b: number) {
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const d = mx - mn;
    Q[0] = r;
    Q[1] = g;
    Q[2] = b;
    if (d < 0.004) return;
    let hh =
      mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    hh *= 60;
    const l = (mx + mn) / 2;
    const s = d / (1 - Math.abs(2 * l - 1) + 1e-6);
    let H = 0;
    let Sx = 0;
    let Lx = 0;
    for (let k = 0; k < 8; k++) {
      let a = Math.abs(hh - CEN[k]);
      if (a > 180) a = 360 - a;
      const wt = Math.max(0, 1 - a / 50);
      if (wt) {
        H += wt * S.h[k];
        Sx += wt * S.s[k];
        Lx += wt * S.l[k];
      }
    }
    if (!(H || Sx || Lx)) return;
    hh = (hh + (H / 100) * 35 + 360) % 360;
    const s2 = clamp(s * (1 + Sx / 100), 0, 1);
    const l2 = clamp(l + (Lx / 100) * 0.2 * clamp(s * 2, 0, 1), 0, 1);
    const c = (1 - Math.abs(2 * l2 - 1)) * s2;
    const xx = c * (1 - Math.abs(((hh / 60) % 2) - 1));
    const m = l2 - c / 2;
    const i = (hh / 60) | 0;
    let u = 0;
    let v = 0;
    let z = 0;
    if (i < 1) {
      u = c;
      v = xx;
    } else if (i < 2) {
      u = xx;
      v = c;
    } else if (i < 3) {
      v = c;
      z = xx;
    } else if (i < 4) {
      v = xx;
      z = c;
    } else if (i < 5) {
      u = xx;
      z = c;
    } else {
      u = c;
      z = xx;
    }
    Q[0] = u + m;
    Q[1] = v + m;
    Q[2] = z + m;
  }

  for (let i = 0, n = w * h; i < n; i++) {
    const o = i * 4;
    let r = (p[o] / 255) * E;
    let g = (p[o + 1] / 255) * E;
    let b = (p[o + 2] / 255) * E;

    r *= 1 + T * 0.25 + Ti * 0.05;
    b *= 1 - T * 0.25 + Ti * 0.05;
    g *= 1 - Ti * 0.2;

    let L = clamp(0.2126 * r + 0.7152 * g + 0.0722 * b, 0, 1);
    const a = sh * (1 - L) * (1 - L) + hi * L * L + wh * sm(0.55, 1, L) + bl * (1 - sm(0, 0.45, L));
    r += a;
    g += a;
    b += a;

    r = (r - 0.5) * C + 0.5;
    g = (g - 0.5) * C + 0.5;
    b = (b - 0.5) * C + 0.5;

    if (Dh) {
      const k = 1 + 0.4 * Dh;
      const z = 0.1 * Dh;
      r = (r - z) * k;
      g = (g - z) * k;
      b = (b - z) * k;
    }

    L = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const f = Math.max(0, 1 + SA + V * (1 - clamp(Math.max(r, g, b) - Math.min(r, g, b), 0, 1)));
    r = L + (r - L) * f;
    g = L + (g - L) * f;
    b = L + (b - L) * f;

    if (hsl) {
      mix(clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1));
      r = Q[0];
      g = Q[1];
      b = Q[2];
    }

    if (profAmt > 0) {
      applyColorProfilePixel(clamp(r, 0, 1), clamp(g, 0, 1), clamp(b, 0, 1), activeProfile, profAmt, POut);
      r = POut[0];
      g = POut[1];
      b = POut[2];
    }

    if (Vg || OptVg) {
      const px = (i % w) / w - 0.5;
      const py = ((i / w) | 0) / h - 0.5;
      const m = Math.pow((px * px + py * py) * 2, 1.2);
      // Optics vignette correction multiplies gain smoothly (positive lifts dark corners)
      if (OptVg) {
        const gain = 1 + OptVg * 0.75 * m;
        r *= gain;
        g *= gain;
        b *= gain;
      }
      if (Vg) {
        if (Vg < 0) {
          const k = 1 + Vg * 0.9 * m;
          r *= k;
          g *= k;
          b *= k;
        } else {
          const k = Vg * 0.6 * m;
          r += (1 - r) * k;
          g += (1 - g) * k;
          b += (1 - b) * k;
        }
      }
    }

    if (G) {
      const n2 = (Math.random() - 0.5) * G;
      r += n2;
      g += n2;
      b += n2;
    }

    p[o] = clamp(r, 0, 1) * 255;
    p[o + 1] = clamp(g, 0, 1) * 255;
    p[o + 2] = clamp(b, 0, 1) * 255;
  }

  // 5. Lens Blur (radial or linear depth-of-field)
  if (S.blurAmt > 0) {
    applyLensBlur(p, w, h, S);
  }

  // 6. Local Masks (Brush, Linear, Radial, Luminance Range)
  if (S.masks && S.masks.length > 0) {
    applyMaskLayers(p, w, h, S.masks, overlayMaskId);
  }

  // 7. Compute final RGB histogram after all edits (excluding overlay tint if possible)
  if (!wantHistogram) return null;
  const hs = new Uint32Array(768);
  for (let i = 0, n = w * h; i < n; i++) {
    const o = i * 4;
    hs[p[o]]++;
    hs[256 + p[o + 1]]++;
    hs[512 + p[o + 2]]++;
  }
  return hs;
}

export function applyEffects(
  cv: HTMLCanvasElement,
  S: EditState,
  wantHistogram = false,
  overlayMaskId: string | null = null,
): Uint32Array | null {
  const w = cv.width;
  const h = cv.height;
  const x = cv.getContext('2d', { willReadFrequently: true });
  if (!x) return null;
  const D = x.getImageData(0, 0, w, h);
  const hs = processPixelBuffer(D.data, w, h, S, wantHistogram, overlayMaskId);
  x.putImageData(D, 0, 0);
  return hs;
}

export function drawHistogram(canvas: HTMLCanvasElement, hist: Uint32Array | null): void {
  const x = canvas.getContext('2d');
  if (!x) return;
  x.clearRect(0, 0, 120, 44);
  if (!hist) return;

  let mx = 1;
  for (let i = 1; i < 255; i++) {
    for (let k = 0; k < 3; k++) {
      mx = Math.max(mx, hist[k * 256 + i]);
    }
  }

  x.save();
  x.globalCompositeOperation = 'lighter';
  const colors = ['rgba(210,80,80,.7)', 'rgba(90,190,90,.7)', 'rgba(90,130,230,.7)'];
  colors.forEach((col, k) => {
    x.fillStyle = col;
    for (let i = 0; i < 256; i++) {
      const v = Math.min(1, Math.sqrt(hist[k * 256 + i] / mx)) * 42;
      x.fillRect(i * 0.47, 44 - v, 1, v);
    }
  });
  x.restore();
}

/**
 * Histogram-based Auto exposure, contrast, white/black points, and RGB color balance.
 */
export function computeAutoAdjust(state: EditState, hist: Uint32Array): EditState {
  let tR = 0;
  let tG = 0;
  let tB = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  const c = new Array<number>(256).fill(0);
  let total = 0;

  for (let i = 0; i < 256; i++) {
    const r = hist[i];
    const g = hist[256 + i];
    const b = hist[512 + i];
    tR += r;
    tG += g;
    tB += b;
    sumR += r * i;
    sumG += g * i;
    sumB += b * i;
    c[i] = r + g + b;
    total += c[i];
  }
  if (!total) return state;

  const meanR = sumR / Math.max(1, tR) / 255;
  const meanG = sumG / Math.max(1, tG) / 255;
  const meanB = sumB / Math.max(1, tB) / 255;
  const meanLum = (meanR + meanG + meanB) / 3;

  let acc = 0;
  let p1 = 0;
  let p99 = 255;
  let f1 = false;
  let f99 = false;
  for (let i = 0; i < 256; i++) {
    acc += c[i];
    if (!f1 && acc / total >= 0.01) {
      p1 = i;
      f1 = true;
    }
    if (!f99 && acc / total >= 0.99) {
      p99 = i;
      f99 = true;
    }
  }

  const spread = (p99 - p1) / 255;
  const contrastDelta = spread < 0.72 ? Math.round((0.78 - spread) * 50) : spread > 0.96 ? -8 : 6;
  // Gray-world gentle white balance correction
  const tempDelta = Math.round(clamp((meanB - meanR) * 85, -28, 28));
  const tintDelta = Math.round(clamp((meanG - (meanR + meanB) / 2) * 75, -22, 22));

  return {
    ...cloneEdit(state),
    exp: +clamp(state.exp + Math.log2(0.45 / Math.max(meanLum, 0.03)) * 0.58, -3, 3).toFixed(2),
    con: Math.round(clamp(state.con + contrastDelta, -100, 100)),
    hi: Math.round(clamp(state.hi + (p99 > 246 ? -14 : 6), -100, 100)),
    sh: Math.round(clamp(state.sh + (p1 < 12 ? 16 : 6), -100, 100)),
    wh: Math.round(clamp(state.wh + (248 - p99) * 0.28, -100, 100)),
    bl: Math.round(clamp(state.bl - (p1 - 6) * 0.45, -100, 100)),
    temp: Math.round(clamp(state.temp + tempDelta, -100, 100)),
    tint: Math.round(clamp(state.tint + tintDelta, -100, 100)),
    vib: Math.round(clamp(state.vib + 10, -100, 100)),
  };
}
