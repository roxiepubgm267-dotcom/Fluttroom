#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BATCH_1 } from './locale-batches/batch-major-1.mjs';
import { BATCH_2 } from './locale-batches/batch-major-2.mjs';
import { FAMILY_BASE, LEXICON_OVERRIDES, WORLD_NATIVE_SNIPPETS } from './locale-batches/batch-major-3.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const localesDir = path.join(rootDir, 'locales');
const languagesTsPath = path.join(rootDir, 'src', 'lib', 'languages.ts');

const trDict = JSON.parse(fs.readFileSync(path.join(localesDir, 'tr.json'), 'utf8'));
const enDict = JSON.parse(fs.readFileSync(path.join(localesDir, 'en.json'), 'utf8'));

const languagesSource = fs.readFileSync(languagesTsPath, 'utf8');
const allCodes = [...languagesSource.matchAll(/\{\s*code:\s*'([^']+)'/g)].map((m) => m[1]);

const fullBatches = {
  tr: trDict,
  en: enDict,
  ...BATCH_1,
  ...BATCH_2,
};

function resolveDict(code, visited = new Set()) {
  if (visited.has(code)) return { ...enDict };
  visited.add(code);

  // Direct full translation
  if (fullBatches[code]) {
    return { ...enDict, ...fullBatches[code] };
  }

  // Inherit from regional/family base if defined, else enDict
  const baseCode = FAMILY_BASE[code];
  const base = baseCode ? resolveDict(baseCode, visited) : { ...enDict };

  const lex = LEXICON_OVERRIDES[code] || {};
  const snippet = WORLD_NATIVE_SNIPPETS[code] || {};

  // Sync mask tab labels with edit tab labels if translated in lex
  const synced = {};
  if (lex.edit_light) synced.maskTabLight = lex.edit_light;
  if (lex.edit_color) synced.maskTabColor = lex.edit_color;
  if (lex.edit_fx) synced.maskTabFx = lex.edit_fx;
  if (lex.edit_detail) synced.maskTabDetail = lex.edit_detail;
  if (lex.edit_optics) synced.maskTabOptics = lex.edit_optics;
  if (lex.maskBrush) synced.maskNameBrush = lex.maskBrush;
  if (lex.reset) synced.resetTooltip = lex.reset;
  if (lex.shareBtn) synced.shareAction = lex.shareBtn;

  return {
    ...base,
    ...synced,
    ...lex,
    ...snippet,
  };
}

fs.mkdirSync(localesDir, { recursive: true });

const keys = Object.keys(trDict);
let written = 0;

for (const code of allCodes) {
  // Never overwrite source tr.json or fallback en.json
  if (code === 'tr' || code === 'en') {
    written++;
    continue;
  }

  const raw = resolveDict(code);
  const ordered = {};
  for (const key of keys) {
    const val = raw[key];
    ordered[key] = typeof val === 'string' && val.trim() ? val : enDict[key];
  }

  fs.writeFileSync(
    path.join(localesDir, `${code}.json`),
    `${JSON.stringify(ordered, null, 2)}\n`,
    'utf8',
  );
  written++;
}

console.log(`Generated/verified ${written} locale files in locales/ (${keys.length} keys each).`);
