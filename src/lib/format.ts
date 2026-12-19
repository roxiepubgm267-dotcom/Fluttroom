/**
 * Locale-aware Intl formatters for numbers, angles, dates, and dimensions.
 */

function safeLocale(locale: string): string {
  try {
    Intl.NumberFormat.supportedLocalesOf([locale]);
    return locale;
  } catch {
    return 'en';
  }
}

export function formatLocalizedNumber(
  value: number,
  locale: string,
  fractionDigits?: number,
): string {
  const loc = safeLocale(locale);
  const digits =
    fractionDigits !== undefined ? fractionDigits : Number.isInteger(value) ? 0 : 2;
  try {
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }).format(value);
  } catch {
    return digits === 0 ? String(Math.round(value)) : value.toFixed(digits);
  }
}

export function formatLocalizedAngle(degrees: number, locale: string): string {
  return `${formatLocalizedNumber(degrees, locale, 2)}°`;
}

export function formatLocalizedPercent(value: number, locale: string): string {
  const loc = safeLocale(locale);
  try {
    return new Intl.NumberFormat(loc, {
      style: 'percent',
      maximumFractionDigits: 0,
    }).format(value / 100);
  } catch {
    return `${Math.round(value)}%`;
  }
}

export function formatLocalizedDate(timestamp: number, locale: string): string {
  const loc = safeLocale(locale);
  try {
    return new Intl.DateTimeFormat(loc, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toLocaleDateString();
  }
}

export function formatLocalizedPixels(px: number, locale: string): string {
  return `${formatLocalizedNumber(px, locale, 0)} px`;
}
