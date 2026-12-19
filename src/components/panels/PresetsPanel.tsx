import { useEffect, useRef } from 'react';
import { formatMessage, type TranslationDict, type TranslationKey } from '../../lib/i18n';
import { applyEffects, applyGeometry, createDefaultEdit } from '../../lib/imageProcessing';
import { BUILTIN_PRESETS } from '../../lib/presets';
import type { CustomPreset, TonePresetData } from '../../types/editor';

interface PresetsPanelProps {
  t: TranslationDict;
  srcCanvas: HTMLCanvasElement | null;
  customPresets: CustomPreset[];
  onApplyPreset: (preset: TonePresetData) => void;
  onDeleteCustomPreset: (index: number) => void;
  onRequestSavePreset: () => void;
}

function PresetThumb({
  srcCanvas,
  preset,
}: {
  srcCanvas: HTMLCanvasElement | null;
  preset: TonePresetData;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !srcCanvas) return;
    const sample = applyGeometry(srcCanvas, createDefaultEdit(), 120, true);
    applyEffects(sample, { ...createDefaultEdit(), ...preset }, false);
    cv.width = sample.width;
    cv.height = sample.height;
    const ctx = cv.getContext('2d');
    if (ctx) {
      ctx.drawImage(sample, 0, 0);
    }
  }, [srcCanvas, preset]);

  return <canvas ref={canvasRef} />;
}

export function PresetsPanel({
  t,
  srcCanvas,
  customPresets,
  onApplyPreset,
  onDeleteCustomPreset,
  onRequestSavePreset,
}: PresetsPanelProps) {
  return (
    <div>
      <div className="kar-pg" data-testid="presets-grid">
        {BUILTIN_PRESETS.map(([key, preset]) => {
          const name = t[key as TranslationKey];
          return (
            <div key={key} className="kar-pg-item">
              <button
                type="button"
                className="kar-pg-btn"
                onClick={() => onApplyPreset(preset)}
              >
                <PresetThumb srcCanvas={srcCanvas} preset={preset} />
                <span>{name}</span>
              </button>
            </div>
          );
        })}

        {customPresets.map(([name, preset], index) => (
          <div key={`custom-${name}-${index}`} className="kar-pg-item">
            <button
              type="button"
              className="kar-pg-btn"
              onClick={() => onApplyPreset(preset)}
            >
              <PresetThumb srcCanvas={srcCanvas} preset={preset} />
              <span>{name}</span>
            </button>
            <button
              type="button"
              className="kar-pg-del"
              aria-label={formatMessage(t.deletePresetAria, { name })}
              onClick={() => onDeleteCustomPreset(index)}
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button type="button" className="kar-chip wide" onClick={onRequestSavePreset}>
        {t.saveCurrentPreset}
      </button>
    </div>
  );
}
