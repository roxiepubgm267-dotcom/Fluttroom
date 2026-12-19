import enLocale from '../../locales/en.json';
import trLocale from '../../locales/tr.json';

export type TranslationDict = typeof trLocale;
export type TranslationKey = keyof TranslationDict;

export const EN_DICT: TranslationDict = enLocale;
export const TR_DICT: TranslationDict = trLocale;

// Lazy-load any of the 193 build-time JSON locale files on demand (100% offline, code-split by Vite)
let localeModules: Record<string, () => Promise<Partial<TranslationDict>>> = {};
try {
  localeModules = import.meta.glob<Partial<TranslationDict>>('../../locales/*.json', {
    import: 'default',
  });
} catch {
  localeModules = {};
}

const loadedCache = new Map<string, TranslationDict>([
  ['en', EN_DICT],
  ['tr', TR_DICT],
]);

/**
 * Merges a partial locale dictionary with English fallback so a missing key
 * never falls back to a raw key string.
 */
export function mergeWithEnglishFallback(partial?: Partial<TranslationDict> | null): TranslationDict {
  if (!partial) return EN_DICT;
  const merged = { ...EN_DICT } as Record<string, string>;
  for (const key of Object.keys(EN_DICT) as TranslationKey[]) {
    const val = partial[key];
    if (typeof val === 'string' && val.trim().length > 0) {
      merged[key] = val;
    }
  }
  return merged as TranslationDict;
}

export function getLoadedDictionary(code: string): TranslationDict | null {
  return loadedCache.get(code) ?? null;
}

export async function loadLocaleDictionary(code: string): Promise<TranslationDict> {
  const cached = loadedCache.get(code);
  if (cached) return cached;

  const loader = localeModules[`../../locales/${code}.json`];
  if (!loader) {
    return EN_DICT;
  }

  try {
    const raw = await loader();
    const merged = mergeWithEnglishFallback(raw);
    loadedCache.set(code, merged);
    return merged;
  } catch {
    return EN_DICT;
  }
}

export function translateKey(
  dict: TranslationDict,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  const raw = dict[key];
  const template = typeof raw === 'string' && raw.trim().length > 0 ? raw : EN_DICT[key];
  return formatMessage(template, params);
}

export function formatMessage(
  template: string,
  params?: Record<string, string | number>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in params ? String(params[key]) : `{${key}}`,
  );
}
