import { useMemo, useState } from 'react';
import { formatLocalizedNumber } from '../../lib/format';
import { formatMessage, type TranslationDict } from '../../lib/i18n';
import {
  findLanguageByCode,
  POPULAR_LANGUAGE_CODES,
  searchLanguages,
  SYSTEM_LANG_CODE,
  WORLD_LANGUAGES,
  type WorldLanguage,
} from '../../lib/languages';

interface LanguageSheetProps {
  selectedPref: string; // 'system' or a language code
  detectedSystemCode: string;
  locale: string;
  t: TranslationDict;
  onSelectSystem: () => void;
  onSelectLanguage: (lang: WorldLanguage) => void;
}

export function LanguageSheet({
  selectedPref,
  detectedSystemCode,
  locale,
  t,
  onSelectSystem,
  onSelectLanguage,
}: LanguageSheetProps) {
  const [query, setQuery] = useState('');

  const detectedMeta = useMemo(
    () => findLanguageByCode(detectedSystemCode),
    [detectedSystemCode],
  );
  const filtered = useMemo(() => searchLanguages(query, WORLD_LANGUAGES), [query]);
  const popular = useMemo(
    () => POPULAR_LANGUAGE_CODES.map((code) => findLanguageByCode(code)),
    [],
  );

  const isSystemActive = selectedPref === SYSTEM_LANG_CODE;

  return (
    <div>
      <input
        type="search"
        className="kar-ta"
        autoFocus
        aria-label={t.languageSearchPlaceholder}
        placeholder={t.languageSearchPlaceholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <p className="kar-note">
        {formatMessage(t.languageCountNote, {
          count: formatLocalizedNumber(WORLD_LANGUAGES.length, locale, 0),
        })}
      </p>

      {!query.trim() && (
        <div className="kar-chips" role="group" aria-label={t.language}>
          {popular.map((lang) => (
            <button
              key={`pop-${lang.code}`}
              type="button"
              className={`kar-chip${!isSystemActive && lang.code === selectedPref ? ' on' : ''}`}
              onClick={() => onSelectLanguage(lang)}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>
      )}

      <div className="kar-lang-list" data-testid="language-list">
        {!query.trim() && (
          <button
            type="button"
            className={`kar-lang-item${isSystemActive ? ' on' : ''}`}
            aria-pressed={isSystemActive}
            onClick={onSelectSystem}
          >
            <span className="kar-lang-names">
              <strong>{t.languageSystemOption}</strong>
              <small>
                {formatMessage(t.languageSystemDetected, {
                  name: `${detectedMeta.nativeName} (${detectedMeta.englishName})`,
                })}
              </small>
            </span>
            <span className="kar-lang-code">{detectedMeta.code.toUpperCase()}</span>
          </button>
        )}

        {filtered.length === 0 ? (
          <p className="kar-note">{t.languageNoResults}</p>
        ) : (
          filtered.map((lang) => {
            const active = !isSystemActive && lang.code === selectedPref;
            return (
              <button
                key={lang.code}
                type="button"
                className={`kar-lang-item${active ? ' on' : ''}`}
                aria-pressed={active}
                onClick={() => onSelectLanguage(lang)}
              >
                <span className="kar-lang-names">
                  <strong>{lang.nativeName}</strong>
                  <small>{lang.englishName}</small>
                </span>
                <span className="kar-lang-code">{lang.code.toUpperCase()}</span>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
