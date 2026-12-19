import test from 'node:test';
import assert from 'node:assert/strict';
import {
  WORLD_LANGUAGES,
  POPULAR_LANGUAGE_CODES,
  SYSTEM_LANG_CODE,
  findLanguageByCode,
  resolveSystemLanguage,
  resolveEffectiveLanguageCode,
  searchLanguages,
} from './languages';
import {
  EN_DICT,
  TR_DICT,
  formatMessage,
  mergeWithEnglishFallback,
  translateKey,
} from './i18n';
import {
  formatLocalizedAngle,
  formatLocalizedNumber,
  formatLocalizedPercent,
  formatLocalizedPixels,
} from './format';

test('WORLD_LANGUAGES includes 193 distinct world languages with RTL metadata', () => {
  assert.equal(WORLD_LANGUAGES.length, 193);
  const codes = new Set(WORLD_LANGUAGES.map((l) => l.code));
  assert.equal(codes.size, 193, 'Language codes must be unique');

  for (const rtlCode of ['ar', 'fa', 'he', 'ur', 'ckb', 'dv', 'yi', 'ps', 'sd', 'ug']) {
    const lang = findLanguageByCode(rtlCode);
    assert.equal(lang.code, rtlCode);
    assert.equal(lang.rtl, true, `Expected ${rtlCode} to have rtl=true`);
  }

  for (const popular of POPULAR_LANGUAGE_CODES) {
    assert.equal(findLanguageByCode(popular).code, popular);
  }
});

test('resolveSystemLanguage & resolveEffectiveLanguageCode detect browser locale cleanly', () => {
  assert.equal(resolveSystemLanguage('tr-TR'), 'tr');
  assert.equal(resolveSystemLanguage('en-US'), 'en');
  assert.equal(resolveSystemLanguage('ar-SA'), 'ar');
  assert.equal(resolveSystemLanguage('zh-Hant-TW'), 'zh-TW');
  assert.equal(resolveSystemLanguage('zh-CN'), 'zh-CN');
  assert.equal(resolveSystemLanguage('pt-BR'), 'pt-BR');
  assert.equal(resolveSystemLanguage('xx-UNKNOWN'), 'en');

  assert.equal(resolveEffectiveLanguageCode(SYSTEM_LANG_CODE, 'ja-JP'), 'ja');
  assert.equal(resolveEffectiveLanguageCode('de', 'en-US'), 'de');
  assert.equal(resolveEffectiveLanguageCode('nonexistent', 'tr-TR'), 'en');
});

test('searchLanguages matches code, native name, Turkish name, and English name diacritic-insensitively', () => {
  assert.ok(searchLanguages('turkce').some((l) => l.code === 'tr'));
  assert.ok(searchLanguages('japonca').some((l) => l.code === 'ja'));
  assert.ok(searchLanguages('arabic').some((l) => l.code === 'ar'));
  assert.ok(searchLanguages('العربية').some((l) => l.code === 'ar'));
  assert.ok(searchLanguages('swahili').some((l) => l.code === 'sw'));
  assert.ok(searchLanguages('fr').some((l) => l.code === 'fr'));
  assert.equal(searchLanguages('').length, 193);
  assert.equal(searchLanguages('xyznonexistentlanguage').length, 0);
});

test('mergeWithEnglishFallback & translateKey fall back to English and never return raw keys', () => {
  const partial = mergeWithEnglishFallback({ addPhoto: 'Foto hinzufügen' });
  assert.equal(partial.addPhoto, 'Foto hinzufügen');
  assert.equal(partial.settings, EN_DICT.settings);
  assert.equal(translateKey(TR_DICT, 'toastPhotosAdded', { count: 3 }), '3 fotoğraf eklendi');
  assert.equal(formatMessage('Hello {name}, {missing}'), 'Hello {name}, {missing}');
});

test('Intl formatters localize numbers, angles, percentages, and pixels', () => {
  assert.equal(formatLocalizedAngle(0, 'tr'), '0,00°');
  assert.equal(formatLocalizedAngle(0, 'en'), '0.00°');
  assert.ok(formatLocalizedNumber(2048, 'en', 0).includes('2'));
  assert.ok(formatLocalizedPercent(50, 'en').includes('50'));
  assert.ok(formatLocalizedPixels(1080, 'tr').endsWith(' px'));
});
