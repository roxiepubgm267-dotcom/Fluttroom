import { useState } from 'react';
import type { TranslationDict } from '../../lib/i18n';

interface MoreActionsSheetProps {
  t: TranslationDict;
  onCopySettings: () => void;
  onPasteSettings: () => void;
  onResetAll: () => void;
  onRequestDeletePhoto: () => void;
}

export function MoreActionsSheet({
  t,
  onCopySettings,
  onPasteSettings,
  onResetAll,
  onRequestDeletePhoto,
}: MoreActionsSheetProps) {
  return (
    <div className="kar-list">
      <button type="button" className="kar-item" onClick={onCopySettings}>
        {t.copySettings}
      </button>
      <button type="button" className="kar-item" onClick={onPasteSettings}>
        {t.pasteSettings}
      </button>
      <button type="button" className="kar-item" onClick={onResetAll}>
        {t.resetAll}
      </button>
      <button type="button" className="kar-item danger" onClick={onRequestDeletePhoto}>
        {t.deletePhoto}
      </button>
    </div>
  );
}

interface ConfirmSheetProps {
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmSheet({
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmSheetProps) {
  return (
    <div>
      <p className="kar-note">{message}</p>
      <div className="kar-go">
        <button type="button" onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="danger-btn" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}

interface SavePresetSheetProps {
  t: TranslationDict;
  onCancel: () => void;
  onSave: (name: string) => void;
}

export function SavePresetSheet({ t, onCancel, onSave }: SavePresetSheetProps) {
  const [name, setName] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onSave(trimmed);
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        className="kar-ta"
        autoFocus
        maxLength={64}
        aria-label={t.presetNamePlaceholder}
        placeholder={t.presetNamePlaceholder}
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <div className="kar-go">
        <button type="button" onClick={onCancel}>
          {t.cancel}
        </button>
        <button type="submit" className="pri" disabled={!name.trim()}>
          {t.save}
        </button>
      </div>
    </form>
  );
}
