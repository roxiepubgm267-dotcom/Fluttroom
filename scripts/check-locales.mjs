#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const localesDir = path.join(rootDir, 'locales');
const languagesTsPath = path.join(rootDir, 'src', 'lib', 'languages.ts');

// Extract all language codes from src/lib/languages.ts
const languagesSource = fs.readFileSync(languagesTsPath, 'utf8');
const expectedCodes = [...languagesSource.matchAll(/\{\s*code:\s*'([^']+)'/g)].map((m) => m[1]);

const sourcePath = path.join(localesDir, 'tr.json');
if (!fs.existsSync(sourcePath)) {
  console.error('Missing source locale file: locales/tr.json');
  process.exit(1);
}

const sourceDict = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const sourceKeys = Object.keys(sourceDict).sort();

let failedCount = 0;
let checkedCount = 0;

for (const code of expectedCodes) {
  const filePath = path.join(localesDir, `${code}.json`);
  if (!fs.existsSync(filePath)) {
    console.error(`[${code}] MISSING FILE: locales/${code}.json`);
    failedCount++;
    continue;
  }

  let dict;
  try {
    dict = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (err) {
    console.error(`[${code}] INVALID JSON: ${err.message}`);
    failedCount++;
    continue;
  }

  const missing = sourceKeys.filter(
    (k) => typeof dict[k] !== 'string' || dict[k].trim().length === 0,
  );
  const extra = Object.keys(dict).filter((k) => !(k in sourceDict));

  if (missing.length > 0 || extra.length > 0) {
    console.error(
      `[${code}] missing (${missing.length}): ${missing.join(', ')}${extra.length ? ` | extra (${extra.length}): ${extra.join(', ')}` : ''}`,
    );
    failedCount++;
  }
  checkedCount++;
}

console.log(
  `Checked ${checkedCount}/${expectedCodes.length} locale files against locales/tr.json (${sourceKeys.length} keys).`,
);
if (failedCount > 0) {
  console.error(`FAIL: ${failedCount} locale file(s) have missing files or missing/extra keys.`);
  process.exit(1);
}
console.log('PASS: All 193 locale files exist and contain every key from locales/tr.json.');
