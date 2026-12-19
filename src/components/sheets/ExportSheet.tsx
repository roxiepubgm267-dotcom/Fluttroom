import { useState } from 'react';
import { formatLocalizedPercent, formatLocalizedPixels } from '../../lib/format';
import type { TranslationDict } from '../../lib/i18n';
import type { ExportFormat, ExportSize } from '../../types/editor';
import { SliderRow } from '../SliderRow';

interface ExportSheetProps {
  t: TranslationDict;
  locale: string;
  initialFormat: ExportFormat;
  initialQuality: number;
  highlightShare?: boolean;
  onExport: (format: ExportFormat, quality: number, size: ExportSize, share: boolean) => void;
}

const FORMATS: Array<[ExportFormat, string]> = [
  ['jpeg', 'JPEG'],
  ['png', 'PNG'],
  ['webp', 'WebP'],
];

export function ExportSheet({
  t,
  locale,
  initialFormat,
  initialQuality,
  highlightShare = false,
  onExport,
}: ExportSheetProps) {
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [size, setSize] = useState<ExportSize>('o');
  const [quality, setQuality] = useState<number>(initialQuality);

  const sizes: Array<[ExportSize, string]> = [
    ['o', t.sizeOriginal],
    ['2048', formatLocalizedPixels(2048, locale)],
    ['1080', formatLocalizedPixels(1080, locale)],
  ];

  return (
    <div>
      <div className="kar-chips" role="group" aria-label={t.formatLabel}>
        {FORMATS.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`kar-chip${format === key ? ' on' : ''}`}
            aria-pressed={format === key}
            onClick={() => setFormat(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="kar-chips" role="group" aria-label={t.sizeLabel}>
        {sizes.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`kar-chip${size === key ? ' on' : ''}`}
            aria-pressed={size === key}
            onClick={() => setSize(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <SliderRow
        label={t.qualityLabel}
        resetTitle={t.resetTooltip}
        min={50}
        max={100}
        step={1}
        defaultValue={92}
        value={quality}
        locale={locale}
        displayValue={formatLocalizedPercent(quality, locale)}
        onChange={setQuality}
      />

      <div className="kar-go">
        <button
          type="button"
          className={highlightShare ? 'pri' : undefined}
          onClick={() => onExport(format, quality, size, true)}
        >
          {t.shareAction}
        </button>
        <button
          type="button"
          className={!highlightShare ? 'pri' : undefined}
          onClick={() => onExport(format, quality, size, false)}
        >
          {t.downloadAction}
        </button>
      </div>
    </div>
  );
}
