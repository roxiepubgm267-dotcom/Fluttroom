import type { ProfileId } from '../types/editor';

export interface ColorProfileSpec {
  id: ProfileId;
  labelKey: `prof_${ProfileId}`;
  // 3x3 color matrix (row-major RGB -> RGB)
  matrix: [number, number, number, number, number, number, number, number, number];
  // Shadow, midtone, highlight 3D-style split-tone tint offsets
  shadows: [number, number, number];
  highlights: [number, number, number];
  // S-curve contrast (-1..1), fade/lift (0..0.15), saturation multiplier
  contrast: number;
  lift: number;
  sat: number;
}

export const COLOR_PROFILES: ColorProfileSpec[] = [
  {
    id: 'standard',
    labelKey: 'prof_standard',
    matrix: [1, 0, 0, 0, 1, 0, 0, 0, 1],
    shadows: [0, 0, 0],
    highlights: [0, 0, 0],
    contrast: 0,
    lift: 0,
    sat: 1,
  },
  {
    id: 'cinema',
    labelKey: 'prof_cinema',
    matrix: [1.08, 0.03, -0.04, -0.01, 1.01, 0.02, -0.05, 0.04, 0.96],
    shadows: [-0.03, 0.02, 0.05],
    highlights: [0.06, 0.03, -0.03],
    contrast: 0.16,
    lift: 0.02,
    sat: 0.96,
  },
  {
    id: 'nordic',
    labelKey: 'prof_nordic',
    matrix: [0.93, 0.03, 0.04, 0.01, 0.99, 0.03, 0.02, 0.05, 1.07],
    shadows: [-0.02, 0.01, 0.05],
    highlights: [0.01, 0.02, 0.04],
    contrast: 0.12,
    lift: 0.03,
    sat: 0.86,
  },
  {
    id: 'portrait',
    labelKey: 'prof_portrait',
    matrix: [1.04, 0.02, -0.02, 0.01, 1.01, 0.0, -0.01, 0.01, 0.98],
    shadows: [0.02, 0.01, 0.0],
    highlights: [0.03, 0.02, -0.01],
    contrast: -0.06,
    lift: 0.03,
    sat: 0.94,
  },
  {
    id: 'kodak',
    labelKey: 'prof_kodak',
    matrix: [1.1, 0.04, -0.05, 0.01, 1.02, -0.01, -0.03, 0.02, 0.92],
    shadows: [0.02, 0.01, -0.01],
    highlights: [0.07, 0.05, -0.04],
    contrast: 0.14,
    lift: 0.025,
    sat: 1.08,
  },
  {
    id: 'fuji',
    labelKey: 'prof_fuji',
    matrix: [0.95, 0.04, 0.0, -0.02, 1.07, 0.02, 0.0, 0.05, 0.97],
    shadows: [-0.02, 0.03, 0.02],
    highlights: [0.02, 0.03, -0.02],
    contrast: 0.15,
    lift: 0.02,
    sat: 1.05,
  },
  {
    id: 'night',
    labelKey: 'prof_night',
    matrix: [0.89, 0.04, 0.06, -0.02, 0.97, 0.07, 0.01, 0.06, 1.12],
    shadows: [-0.03, 0.0, 0.07],
    highlights: [0.03, 0.02, 0.02],
    contrast: 0.22,
    lift: 0.01,
    sat: 0.92,
  },
  {
    id: 'bw',
    labelKey: 'prof_bw',
    matrix: [0.32, 0.56, 0.12, 0.32, 0.56, 0.12, 0.32, 0.56, 0.12],
    shadows: [-0.02, -0.02, -0.02],
    highlights: [0.03, 0.03, 0.03],
    contrast: 0.32,
    lift: 0.0,
    sat: 0,
  },
  {
    id: 'silver',
    labelKey: 'prof_silver',
    matrix: [0.36, 0.52, 0.12, 0.35, 0.53, 0.12, 0.33, 0.52, 0.15],
    shadows: [0.01, 0.01, 0.02],
    highlights: [0.02, 0.02, 0.0],
    contrast: 0.08,
    lift: 0.065,
    sat: 0.1,
  },
  {
    id: 'emerald',
    labelKey: 'prof_emerald',
    matrix: [0.94, 0.05, -0.02, -0.02, 1.09, 0.01, -0.02, 0.06, 0.96],
    shadows: [-0.03, 0.04, 0.02],
    highlights: [0.05, 0.04, -0.02],
    contrast: 0.18,
    lift: 0.015,
    sat: 1.04,
  },
];

const PROFILE_MAP = new Map<ProfileId, ColorProfileSpec>(
  COLOR_PROFILES.map((p) => [p.id, p]),
);

export function getColorProfile(id: ProfileId): ColorProfileSpec {
  return PROFILE_MAP.get(id) ?? COLOR_PROFILES[0];
}

export function applyColorProfilePixel(
  r: number,
  g: number,
  b: number,
  profile: ColorProfileSpec,
  amount01: number,
  out: [number, number, number],
): void {
  if (amount01 <= 0 || profile.id === 'standard') {
    out[0] = r;
    out[1] = g;
    out[2] = b;
    return;
  }

  const m = profile.matrix;
  let pr = m[0] * r + m[1] * g + m[2] * b;
  let pg = m[3] * r + m[4] * g + m[5] * b;
  let pb = m[6] * r + m[7] * g + m[8] * b;

  // 3D-style luminance-weighted split toning (shadows & highlights)
  const lum = Math.max(0, Math.min(1, 0.2126 * pr + 0.7152 * pg + 0.0722 * pb));
  const shW = (1 - lum) * (1 - lum);
  const hiW = lum * lum;
  pr += profile.shadows[0] * shW + profile.highlights[0] * hiW;
  pg += profile.shadows[1] * shW + profile.highlights[1] * hiW;
  pb += profile.shadows[2] * shW + profile.highlights[2] * hiW;

  // S-curve contrast + film toe lift
  if (profile.contrast !== 0) {
    const c = 1 + profile.contrast * 0.9;
    pr = (pr - 0.5) * c + 0.5;
    pg = (pg - 0.5) * c + 0.5;
    pb = (pb - 0.5) * c + 0.5;
  }
  if (profile.lift > 0) {
    pr = pr * (1 - profile.lift) + profile.lift;
    pg = pg * (1 - profile.lift) + profile.lift;
    pb = pb * (1 - profile.lift) + profile.lift;
  }

  // Saturation shaping
  if (profile.sat !== 1) {
    const l2 = 0.2126 * pr + 0.7152 * pg + 0.0722 * pb;
    pr = l2 + (pr - l2) * profile.sat;
    pg = l2 + (pg - l2) * profile.sat;
    pb = l2 + (pb - l2) * profile.sat;
  }

  // Blend by profile intensity
  out[0] = r + (pr - r) * amount01;
  out[1] = g + (pg - g) * amount01;
  out[2] = b + (pb - b) * amount01;
}
