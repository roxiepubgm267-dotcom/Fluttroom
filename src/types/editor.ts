export type AspectRatioKey =
  | 'o'
  | 'free'
  | '1:1'
  | '4:5'
  | '5:4'
  | '3:2'
  | '2:3'
  | '16:9'
  | '9:16';

export type BottomToolId = 'auto' | 'presets' | 'crop' | 'edit' | 'mask' | 'remove';

export type EditSubTabId =
  | 'light'
  | 'color'
  | 'blur'
  | 'fx'
  | 'detail'
  | 'optics'
  | 'profiles';

export type CropSubTabId = 'aspect' | 'geometry';

export type MaskType = 'brush' | 'linear' | 'radial' | 'luminance';
export type MaskSubTabId = 'light' | 'color' | 'fx' | 'detail' | 'optics';

export type RemoveMode = 'heal' | 'clone';
export type BlurMode = 'radial' | 'linear';

export type ProfileId =
  | 'standard'
  | 'cinema'
  | 'nordic'
  | 'portrait'
  | 'kodak'
  | 'fuji'
  | 'night'
  | 'bw'
  | 'silver'
  | 'emerald';

export type ExportFormat = 'jpeg' | 'png' | 'webp';
export type ExportSize = 'o' | '2048' | '1080';

export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface MaskBrushStroke {
  points: [number, number][];
  size: number;
  op: 'add' | 'subtract';
}

export interface MaskAdjustments {
  exp: number;
  con: number;
  hi: number;
  sh: number;
  wh: number;
  bl: number;
  temp: number;
  tint: number;
  vib: number;
  sat: number;
  tex: number;
  cla: number;
  dh: number;
  vig: number;
  gr: number;
  shp: number;
  nr: number;
  optVig: number;
  optCa: number;
}

export interface MaskLayer {
  id: string;
  type: MaskType;
  name: string;
  visible: boolean;
  invert: boolean;
  mode: 'add' | 'subtract';
  feather: number;
  // Brush mask data
  strokes: MaskBrushStroke[];
  // Linear gradient endpoints (normalized 0..1)
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  // Radial gradient ellipse (normalized 0..1)
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  // Luminance range (0..100)
  lumMin: number;
  lumMax: number;
  adj: MaskAdjustments;
}

export interface HealStroke {
  id: string;
  mode: RemoveMode;
  size: number;
  points: [number, number][];
  source?: [number, number];
}

export interface EditState {
  // Light
  exp: number;
  con: number;
  hi: number;
  sh: number;
  wh: number;
  bl: number;
  // Color + HSL mix
  temp: number;
  tint: number;
  vib: number;
  sat: number;
  h: number[];
  s: number[];
  l: number[];
  // Lens Blur
  blurAmt: number;
  blurMode: BlurMode;
  blurX: number;
  blurY: number;
  blurSize: number;
  blurFeather: number;
  // Effects
  tex: number;
  cla: number;
  dh: number;
  vig: number;
  gr: number;
  // Detail
  shp: number;
  nr: number;
  // Optics
  optVig: number;
  optCa: number;
  optDist: number;
  // Profile
  profile: ProfileId;
  profileAmt: number;
  // Crop & Expand + Geometry
  rot: number;
  flip: number;
  ang: number;
  asp: AspectRatioKey;
  aspLock: boolean;
  zoom: number;
  crop: CropRect;
  expand: boolean;
  perspV: number;
  perspH: number;
  geoDist: number;
  geoScale: number;
  offsetX: number;
  offsetY: number;
  // Local masks & non-destructive remove strokes
  masks: MaskLayer[];
  healStrokes: HealStroke[];
}

export type TonePresetData = Partial<
  Omit<
    EditState,
    | 'rot'
    | 'flip'
    | 'ang'
    | 'asp'
    | 'aspLock'
    | 'zoom'
    | 'crop'
    | 'expand'
    | 'perspV'
    | 'perspH'
    | 'geoDist'
    | 'geoScale'
    | 'offsetX'
    | 'offsetY'
    | 'masks'
    | 'healStrokes'
  >
>;

export type CustomPreset = [string, TonePresetData];

export interface PhotoRecord {
  id: string;
  name: string;
  blob: Blob;
  edit: EditState | null;
  thumb: string;
  t: number;
}

export interface AppConfig {
  snow: boolean;
  fmt: ExportFormat;
  q: number;
  lang: string; // 'system' or any of the 193 language codes
}

export type ScalarEditKey =
  | 'exp'
  | 'con'
  | 'hi'
  | 'sh'
  | 'wh'
  | 'bl'
  | 'temp'
  | 'tint'
  | 'vib'
  | 'sat'
  | 'tex'
  | 'cla'
  | 'dh'
  | 'vig'
  | 'gr'
  | 'shp'
  | 'nr'
  | 'optVig'
  | 'optCa'
  | 'optDist';

export interface SliderSpec {
  key: ScalarEditKey;
  labelKey: string;
  min?: number;
  max?: number;
  step?: number;
}
