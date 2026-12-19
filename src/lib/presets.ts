import type {
  BottomToolId,
  EditState,
  EditSubTabId,
  MaskSubTabId,
  SliderSpec,
  TonePresetData,
} from '../types/editor';
import { cloneEdit, createDefaultEdit, mergeWithDefaultEdit } from './imageProcessing';

export const BOTTOM_TOOLS: BottomToolId[] = [
  'auto',
  'presets',
  'crop',
  'edit',
  'mask',
  'remove',
];

export const EDIT_SUB_TABS: EditSubTabId[] = [
  'light',
  'color',
  'blur',
  'fx',
  'detail',
  'optics',
  'profiles',
];

export const MASK_SUB_TABS: MaskSubTabId[] = ['light', 'color', 'fx', 'detail', 'optics'];

export const EDIT_SLIDERS: Partial<Record<EditSubTabId, SliderSpec[]>> = {
  light: [
    { key: 'exp', labelKey: 'sl_exp', min: -3, max: 3, step: 0.05 },
    { key: 'con', labelKey: 'sl_con' },
    { key: 'hi', labelKey: 'sl_hi' },
    { key: 'sh', labelKey: 'sl_sh' },
    { key: 'wh', labelKey: 'sl_wh' },
    { key: 'bl', labelKey: 'sl_bl' },
  ],
  color: [
    { key: 'temp', labelKey: 'sl_temp' },
    { key: 'tint', labelKey: 'sl_tint' },
    { key: 'vib', labelKey: 'sl_vib' },
    { key: 'sat', labelKey: 'sl_sat' },
  ],
  fx: [
    { key: 'tex', labelKey: 'sl_tex' },
    { key: 'cla', labelKey: 'sl_cla' },
    { key: 'dh', labelKey: 'sl_dh' },
    { key: 'vig', labelKey: 'sl_vig' },
    { key: 'gr', labelKey: 'sl_gr', min: 0, max: 100 },
  ],
  detail: [
    { key: 'shp', labelKey: 'sl_shp', min: 0, max: 100 },
    { key: 'nr', labelKey: 'sl_nr', min: 0, max: 100 },
  ],
  optics: [
    { key: 'optVig', labelKey: 'optVignette', min: -100, max: 100 },
    { key: 'optCa', labelKey: 'optChromatic', min: 0, max: 100 },
    { key: 'optDist', labelKey: 'optDistortion', min: -100, max: 100 },
  ],
};

export const MASK_SLIDERS: Record<
  MaskSubTabId,
  Array<{ key: keyof EditState['masks'][number]['adj']; labelKey: string; min?: number; max?: number; step?: number }>
> = {
  light: [
    { key: 'exp', labelKey: 'sl_exp', min: -3, max: 3, step: 0.05 },
    { key: 'con', labelKey: 'sl_con' },
    { key: 'hi', labelKey: 'sl_hi' },
    { key: 'sh', labelKey: 'sl_sh' },
    { key: 'wh', labelKey: 'sl_wh' },
    { key: 'bl', labelKey: 'sl_bl' },
  ],
  color: [
    { key: 'temp', labelKey: 'sl_temp' },
    { key: 'tint', labelKey: 'sl_tint' },
    { key: 'vib', labelKey: 'sl_vib' },
    { key: 'sat', labelKey: 'sl_sat' },
  ],
  fx: [
    { key: 'tex', labelKey: 'sl_tex' },
    { key: 'cla', labelKey: 'sl_cla' },
    { key: 'dh', labelKey: 'sl_dh' },
    { key: 'vig', labelKey: 'sl_vig' },
    { key: 'gr', labelKey: 'sl_gr', min: 0, max: 100 },
  ],
  detail: [
    { key: 'shp', labelKey: 'sl_shp', min: 0, max: 100 },
    { key: 'nr', labelKey: 'sl_nr', min: 0, max: 100 },
  ],
  optics: [
    { key: 'optVig', labelKey: 'optVignette', min: -100, max: 100 },
    { key: 'optCa', labelKey: 'optChromatic', min: 0, max: 100 },
  ],
};

export const BAND_COLORS = [
  '#d9534f',
  '#e8883c',
  '#e3c84a',
  '#5fae5f',
  '#4fb8b0',
  '#4a7fd0',
  '#8a63c4',
  '#d067a0',
] as const;

export const BUILTIN_PRESETS: Array<[string, TonePresetData]> = [
  ['pre_0', { exp: 0.25, temp: -12, hi: -20, sh: 25, cla: 15, vib: 12, profile: 'nordic', profileAmt: 55 }],
  ['pre_1', { temp: 24, con: 15, sh: 15, vig: -25, sat: 10, profile: 'cinema', profileAmt: 60 }],
  ['pre_2', { temp: -6, con: 12, cla: 20, s: [0, 0, 0, -15, 0, 0, 0, 0], l: [0, 0, 0, -15, 0, 0, 0, 0], vig: -20, profile: 'fuji', profileAmt: 65 }],
  ['pre_3', { temp: 30, tint: 8, hi: -15, sh: 20, vib: 18, profile: 'kodak', profileAmt: 65 }],
  ['pre_4', { exp: -0.2, temp: -22, con: 20, bl: -15, dh: 15, vig: -30, profile: 'night', profileAmt: 70 }],
  ['pre_5', { sat: -100, con: 28, cla: 25, gr: 18, profile: 'bw', profileAmt: 80 }],
  ['pre_6', { con: -12, bl: 35, wh: -15, sat: -18, gr: 25, temp: 8, profile: 'silver', profileAmt: 45 }],
  ['pre_7', { con: 15, vib: 35, cla: 15, dh: 10 }],
];

export function applyPresetToState(current: EditState, preset: TonePresetData): EditState {
  const next = mergeWithDefaultEdit({
    ...createDefaultEdit(),
    ...cloneEdit(preset),
    // Preserve geometry, masks, and heal strokes
    rot: current.rot,
    flip: current.flip,
    ang: current.ang,
    asp: current.asp,
    aspLock: current.aspLock,
    zoom: current.zoom,
    crop: cloneEdit(current.crop),
    expand: current.expand,
    perspV: current.perspV,
    perspH: current.perspH,
    geoDist: current.geoDist,
    geoScale: current.geoScale,
    offsetX: current.offsetX,
    offsetY: current.offsetY,
    masks: cloneEdit(current.masks),
    healStrokes: cloneEdit(current.healStrokes),
  });
  return next;
}

export interface HistoryStack {
  items: string[];
  index: number;
}

export function createHistoryStack(initial: EditState): HistoryStack {
  return {
    items: [JSON.stringify(initial)],
    index: 0,
  };
}

export function pushHistoryStack(stack: HistoryStack, nextState: EditState): HistoryStack {
  const serialized = JSON.stringify(nextState);
  if (stack.items[stack.index] === serialized) return stack;
  const sliced = stack.items.slice(0, stack.index + 1);
  sliced.push(serialized);
  let nextIndex = sliced.length - 1;
  if (sliced.length > 60) {
    sliced.shift();
    nextIndex--;
  }
  return { items: sliced, index: nextIndex };
}
