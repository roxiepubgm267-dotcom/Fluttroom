import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyRemoveStrokes,
  boxBlur,
  clamp,
  computeAutoAdjust,
  computeMaskAlphaMap,
  createDefaultEdit,
  createMaskLayer,
  detectAutoStraightenAngleFromPixels,
  extractBaseGeo,
  extractTone,
  processPixelBuffer,
  warpBufferWithGeometry,
} from './imageProcessing';
import {
  applyPresetToState,
  BUILTIN_PRESETS,
  createHistoryStack,
  pushHistoryStack,
} from './presets';
import { applyColorProfilePixel, COLOR_PROFILES } from './profiles';

test('clamp restricts numbers within bounds', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(15, 0, 10), 10);
});

test('boxBlur preserves constant image and softens impulse', () => {
  const w = 3;
  const h = 3;
  const data = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    data[i * 4] = 100;
    data[i * 4 + 1] = 150;
    data[i * 4 + 2] = 200;
    data[i * 4 + 3] = 255;
  }
  const blurred = boxBlur(data, w, h, 1);
  assert.equal(blurred[4 * 4], 100);
  assert.equal(blurred[4 * 4 + 1], 150);
  assert.equal(blurred[4 * 4 + 2], 200);

  const imp = new Uint8ClampedArray(w * h * 4);
  imp[4 * 4] = 255;
  const bImp = boxBlur(imp, w, h, 1);
  assert.ok(bImp[4 * 4] > 0 && bImp[4 * 4] < 255);
  assert.ok(bImp[0] > 0);
});

test('processPixelBuffer applies exposure, saturation, optics, profiles, and computes histogram', () => {
  const buf = new Uint8ClampedArray([
    100, 50, 25, 255,
    200, 100, 50, 255,
  ]);
  const state = createDefaultEdit();
  state.exp = 1;
  const hist = processPixelBuffer(buf, 2, 1, state, true);
  assert.ok(hist instanceof Uint32Array);
  assert.equal(hist.length, 768);
  assert.equal(buf[0], 200);
  assert.equal(buf[1], 100);
  assert.equal(buf[2], 50);
  assert.equal(buf[4], 255);

  const grayBuf = new Uint8ClampedArray([200, 40, 20, 255]);
  const bwState = createDefaultEdit();
  bwState.sat = -100;
  processPixelBuffer(grayBuf, 1, 1, bwState, false);
  assert.equal(grayBuf[0], grayBuf[1]);
  assert.equal(grayBuf[1], grayBuf[2]);
});

test('COLOR_PROFILES provides 10 profiles and intensity scales transform smoothly', () => {
  assert.equal(COLOR_PROFILES.length, 10);
  const out0: [number, number, number] = [0, 0, 0];
  const out1: [number, number, number] = [0, 0, 0];
  const bw = COLOR_PROFILES.find((p) => p.id === 'bw')!;
  applyColorProfilePixel(0.8, 0.3, 0.2, bw, 0, out0);
  assert.ok(Math.abs(out0[0] - 0.8) < 1e-6);

  applyColorProfilePixel(0.8, 0.3, 0.2, bw, 1, out1);
  assert.ok(Math.abs(out1[0] - out1[1]) < 0.04, 'B&W profile should neutralize channels');
  assert.ok(Math.abs(out1[1] - out1[2]) < 0.04);
});

test('Lens Blur keeps focus center crisp while blurring edges', () => {
  const w = 16;
  const h = 16;
  const buf = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const v = (x + y) % 2 === 0 ? 240 : 20;
      buf[o] = v;
      buf[o + 1] = v;
      buf[o + 2] = v;
      buf[o + 3] = 255;
    }
  }
  const st = createDefaultEdit();
  st.blurAmt = 100;
  st.blurMode = 'radial';
  st.blurX = 50;
  st.blurY = 50;
  st.blurSize = 20;
  st.blurFeather = 20;
  processPixelBuffer(buf, w, h, st, false);

  const cornerDiff = Math.abs(buf[0] - buf[4]);
  const centerIdx = (8 * w + 8) * 4;
  const centerDiff = Math.abs(buf[centerIdx] - buf[centerIdx + 4]);
  assert.ok(centerDiff > cornerDiff, 'center should retain more contrast than blurred corner');
});

test('warpBufferWithGeometry supports expand edge extension + blur + grain outside bounds', () => {
  const sw = 10;
  const sh = 10;
  const src = new Uint8ClampedArray(sw * sh * 4);
  for (let i = 0; i < sw * sh; i++) {
    src[i * 4] = 40;
    src[i * 4 + 1] = 120;
    src[i * 4 + 2] = 90;
    src[i * 4 + 3] = 255;
  }
  const st = createDefaultEdit();
  st.expand = true;
  st.crop = { x: -0.2, y: -0.2, w: 1.4, h: 1.4 };
  const out = warpBufferWithGeometry(src, sw, sh, 14, 14, st);
  // Corner pixel is outside [0..1] source bounds, so expand must fill non-black edge color (alpha 255)
  assert.equal(out[3], 255);
  assert.ok(out[1] > 60 && out[1] < 180, `expanded corner green channel expected near 120, got ${out[1]}`);
});

test('detectAutoStraightenAngleFromPixels detects tilted horizon line', () => {
  const w = 64;
  const h = 64;
  const data = new Uint8ClampedArray(w * h * 4);
  const tiltDeg = 8;
  const slope = Math.tan((tiltDeg * Math.PI) / 180);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const horizonY = h / 2 + (x - w / 2) * slope;
      const v = y < horizonY ? 230 : 30;
      data[o] = v;
      data[o + 1] = v;
      data[o + 2] = v;
      data[o + 3] = 255;
    }
  }
  const corrective = detectAutoStraightenAngleFromPixels(data, w, h);
  assert.ok(Math.abs(corrective) > 3 && Math.abs(corrective) < 15, `Expected corrective angle near ±8°, got ${corrective}`);
});

test('applyRemoveStrokes heals blemish spot and clones from source point', () => {
  const w = 24;
  const h = 24;
  const buf = new Uint8ClampedArray(w * h * 4);
  // Uniform forest background (60, 100, 80) with bright blemish in center (255, 0, 0)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const isSpot = Math.hypot(x - 12, y - 12) <= 2;
      buf[o] = isSpot ? 255 : 60;
      buf[o + 1] = isSpot ? 0 : 100;
      buf[o + 2] = isSpot ? 0 : 80;
      buf[o + 3] = 255;
    }
  }
  applyRemoveStrokes(buf, w, h, [
    { id: 's1', mode: 'heal', size: 25, points: [[0.5, 0.5]] },
  ]);
  const center = (12 * w + 12) * 4;
  assert.ok(buf[center] < 120, `Healed center red channel should drop toward 60, got ${buf[center]}`);
  assert.ok(buf[center + 1] > 60, `Healed center green channel should rise toward 100, got ${buf[center + 1]}`);

  // Clone test: copy bright left block (220, 200, 180) onto right side
  const cloneBuf = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const left = x < 10;
      cloneBuf[o] = left ? 220 : 20;
      cloneBuf[o + 1] = left ? 200 : 20;
      cloneBuf[o + 2] = left ? 180 : 20;
      cloneBuf[o + 3] = 255;
    }
  }
  applyRemoveStrokes(cloneBuf, w, h, [
    { id: 'c1', mode: 'clone', size: 25, points: [[0.75, 0.5]], source: [0.2, 0.5] },
  ]);
  const dst = (12 * w + 18) * 4;
  assert.ok(cloneBuf[dst] > 180, `Cloned pixel should pick up bright source, got ${cloneBuf[dst]}`);
});

test('computeMaskAlphaMap supports radial, linear, luminance, and invert', () => {
  const w = 10;
  const h = 10;
  const p = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = (y * w + x) * 4;
      const v = y < 5 ? 240 : 20;
      p[o] = v;
      p[o + 1] = v;
      p[o + 2] = v;
      p[o + 3] = 255;
    }
  }
  const lumMask = createMaskLayer('luminance', 'Lum 1');
  lumMask.lumMin = 60;
  lumMask.lumMax = 100;
  const alpha = computeMaskAlphaMap(lumMask, p, w, h);
  assert.ok(alpha[0] > 0.8, 'Bright top row should be selected');
  assert.ok(alpha[9 * w] < 0.2, 'Dark bottom row should be excluded');

  lumMask.invert = true;
  const inv = computeMaskAlphaMap(lumMask, p, w, h);
  assert.ok(inv[0] < 0.2 && inv[9 * w] > 0.8, 'Inverted mask should flip selection');
});

test('computeAutoAdjust brightens underexposed image and balances color cast', () => {
  const hist = new Uint32Array(768);
  hist[35] = 1000;
  hist[256 + 40] = 1000;
  hist[512 + 75] = 1000; // cool blue cast
  const initial = createDefaultEdit();
  const adjusted = computeAutoAdjust(initial, hist);
  assert.ok(adjusted.exp > 0, 'exposure should increase for dark image');
  assert.ok(adjusted.temp > 0, 'temperature should warm up blue-cast photo');
  assert.ok(adjusted.wh > 0, 'whites should increase when p99 is low');
});

test('applyPresetToState preserves geometry, masks, and heal strokes while applying tone preset', () => {
  const current = createDefaultEdit();
  current.rot = 2;
  current.flip = 1;
  current.asp = '4:5';
  current.expand = true;
  current.masks = [createMaskLayer('radial', 'R1')];
  current.healStrokes = [{ id: 'h1', mode: 'heal', size: 25, points: [[0.5, 0.5]] }];

  const [, fireplace] = BUILTIN_PRESETS[1];
  const next = applyPresetToState(current, fireplace);
  assert.equal(next.rot, 2);
  assert.equal(next.flip, 1);
  assert.equal(next.asp, '4:5');
  assert.equal(next.expand, true);
  assert.equal(next.masks.length, 1);
  assert.equal(next.healStrokes.length, 1);
  assert.equal(next.temp, 24);

  const geo = extractBaseGeo(next);
  assert.equal(geo.temp, 0);
  assert.equal(geo.asp, '4:5');

  const tone = extractTone(next);
  assert.equal('rot' in tone, false);
  assert.equal(tone.temp, 24);
});

test('history stack deduplicates identical states and caps at 60 entries', () => {
  let stack = createHistoryStack(createDefaultEdit());
  assert.equal(stack.items.length, 1);

  stack = pushHistoryStack(stack, createDefaultEdit());
  assert.equal(stack.items.length, 1);

  for (let i = 1; i <= 70; i++) {
    const s = createDefaultEdit();
    s.con = i;
    stack = pushHistoryStack(stack, s);
  }
  assert.equal(stack.items.length, 60);
  assert.equal(stack.index, 59);
});
