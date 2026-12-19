import { formatLocalizedNumber } from '../../lib/format';
import { formatMessage, type TranslationDict } from '../../lib/i18n';
import type { RemoveMode } from '../../types/editor';
import { SliderRow } from '../SliderRow';

interface RemovePanelProps {
  t: TranslationDict;
  locale: string;
  mode: RemoveMode;
  size: number;
  strokeCount: number;
  hasCloneSource: boolean;
  pickingCloneSource: boolean;
  onChangeMode: (mode: RemoveMode) => void;
  onChangeSize: (size: number) => void;
  onTogglePickSource: () => void;
  onClearStrokes: () => void;
}

export function RemovePanel({
  t,
  locale,
  mode,
  size,
  strokeCount,
  hasCloneSource,
  pickingCloneSource,
  onChangeMode,
  onChangeSize,
  onTogglePickSource,
  onClearStrokes,
}: RemovePanelProps) {
  return (
    <div>
      <div className="kar-chips" role="group" aria-label={t.tool_remove}>
        <button
          type="button"
          className={`kar-chip${mode === 'heal' ? ' on' : ''}`}
          aria-pressed={mode === 'heal'}
          onClick={() => onChangeMode('heal')}
        >
          {t.removeHeal}
        </button>
        <button
          type="button"
          className={`kar-chip${mode === 'clone' ? ' on' : ''}`}
          aria-pressed={mode === 'clone'}
          onClick={() => onChangeMode('clone')}
        >
          {t.removeClone}
        </button>

        {mode === 'clone' && (
          <button
            type="button"
            className={`kar-chip${pickingCloneSource ? ' on' : ''}`}
            aria-pressed={pickingCloneSource}
            onClick={onTogglePickSource}
          >
            {hasCloneSource && !pickingCloneSource ? t.removeSourceReady : t.removeSetSource}
          </button>
        )}

        {strokeCount > 0 && (
          <button type="button" className="kar-chip danger-chip" onClick={onClearStrokes}>
            {t.removeClear}
          </button>
        )}
      </div>

      <SliderRow
        label={t.removeSize}
        value={size}
        min={5}
        max={100}
        step={1}
        defaultValue={25}
        locale={locale}
        resetTitle={t.resetTooltip}
        onChange={onChangeSize}
      />

      <p className="kar-note">
        {mode === 'heal' ? t.removeHealHint : t.removeCloneHint}
        {strokeCount > 0
          ? ` · ${formatMessage(t.removeStrokeCount, {
              count: formatLocalizedNumber(strokeCount, locale, 0),
            })}`
          : ''}
      </p>
    </div>
  );
}
