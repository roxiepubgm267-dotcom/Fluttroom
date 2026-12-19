import type { TranslationDict } from '../../lib/i18n';

interface SettingsSheetProps {
  t: TranslationDict;
  snowEnabled: boolean;
  languageLabel: string;
  onToggleSnow: () => void;
  onOpenLanguage: () => void;
  onRequestClearAll: () => void;
}

export function SettingsSheet({
  t,
  snowEnabled,
  languageLabel,
  onToggleSnow,
  onOpenLanguage,
  onRequestClearAll,
}: SettingsSheetProps) {
  return (
    <div className="kar-list">
      <button type="button" className="kar-item" onClick={onToggleSnow}>
        {t.snowLabel}: {snowEnabled ? t.onLabel : t.offLabel}
      </button>
      <button type="button" className="kar-item" onClick={onOpenLanguage}>
        {t.language}: {languageLabel}
      </button>
      <p className="kar-note">{t.privacyNote}</p>
      <button type="button" className="kar-item danger" onClick={onRequestClearAll}>
        {t.clearAllData}
      </button>
    </div>
  );
}
