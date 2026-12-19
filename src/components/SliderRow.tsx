import { formatLocalizedNumber } from '../lib/format';

interface SliderRowProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  locale: string;
  displayValue?: string;
  resetTitle: string;
  onChange: (value: number) => void;
  onCommit?: () => void;
}

export function SliderRow({
  label,
  value,
  min = -100,
  max = 100,
  step = 1,
  defaultValue,
  locale,
  displayValue,
  resetTitle,
  onChange,
  onCommit,
}: SliderRowProps) {
  const resetTo = defaultValue !== undefined ? defaultValue : min > 0 ? min : 0;

  return (
    <label className="kar-row">
      <span>{label}</span>
      <output
        title={resetTitle}
        onClick={(e) => {
          e.preventDefault();
          onChange(resetTo);
          onCommit?.();
        }}
      >
        {displayValue ?? formatLocalizedNumber(value, locale)}
      </output>
      <input
        type="range"
        className="kar-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        onMouseUp={() => onCommit?.()}
        onTouchEnd={() => onCommit?.()}
        onKeyUp={() => onCommit?.()}
      />
    </label>
  );
}
