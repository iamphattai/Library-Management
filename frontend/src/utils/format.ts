// ============================================================
// BookHub — Format Utilities (SCRUM-93)
// ============================================================

export type FormattableValue = number | string | null | undefined;
export type DateInput = string | number | Date | null | undefined;

/** Giá trị hiển thị khi dữ liệu không hợp lệ hoặc bị thiếu. */
export const FORMAT_FALLBACK = '—';

function toFiniteNumber(value: FormattableValue): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;

  const trimmed = value.trim();
  if (trimmed === '') return null;

  // Chấp nhận cách viết thường gặp trong dữ liệu/thiết kế: 1,450,000 hoặc 1.450.000.
  let normalized = trimmed;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(trimmed)) {
    normalized = trimmed.replace(/,/g, '');
  } else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(trimmed)) {
    normalized = trimmed.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d+(,\d+)$/.test(trimmed)) {
    normalized = trimmed.replace(',', '.');
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

const VND_FORMATTER = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/**
 * Định dạng tiền theo Figma BookHub, ví dụ `1450000` → `1,450,000 đ`.
 * Nhận number hoặc chuỗi số; trả `fallback` nếu null/undefined/không hợp lệ.
 */
export function formatVND(
  value: FormattableValue,
  fallback: string = FORMAT_FALLBACK,
): string {
  const number = toFiniteNumber(value);
  if (number === null) return fallback;
  return `${VND_FORMATTER.format(number)} đ`;
}

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
const DATETIME_REGEX = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?/;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function parseDateInput(value: DateInput): Date | null {
  if (value === null || value === undefined) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const trimmed = value.trim();
  if (trimmed === '') return null;

  // DATE/DATETIME MySQL không có timezone: đọc theo giờ địa phương để tránh lùi ngày.
  const localMatch = trimmed.match(DATE_ONLY_REGEX) ?? trimmed.match(DATETIME_REGEX);
  if (localMatch) {
    const [, year, month, day] = localMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    if (
      date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 ||
      date.getDate() !== Number(day)
    ) {
      return null;
    }
    return date;
  }

  // ISO có timezone được parse theo instant thực tế.
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Định dạng ngày theo Figma BookHub, ví dụ `2025-08-15` → `15/08/2025`.
 * Nhận chuỗi DATE/DATETIME MySQL, ISO, Date hoặc timestamp.
 */
export function formatDateVN(
  value: DateInput,
  fallback: string = FORMAT_FALLBACK,
): string {
  const date = parseDateInput(value);
  if (!date) return fallback;
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

const PERCENT_FORMATTERS = new Map<number, Intl.NumberFormat>();

function getPercentFormatter(fractionDigits: number): Intl.NumberFormat {
  let formatter = PERCENT_FORMATTERS.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: fractionDigits,
    });
    PERCENT_FORMATTERS.set(fractionDigits, formatter);
  }
  return formatter;
}

/**
 * Định dạng phần trăm theo Figma BookHub, ví dụ `94.2` → `94.2%`.
 * Giá trị đầu vào theo thang 0–100; mặc định hiển thị tối đa 1 chữ số thập phân.
 */
export function formatPercent(
  value: FormattableValue,
  fractionDigits = 1,
  fallback: string = FORMAT_FALLBACK,
): string {
  const number = toFiniteNumber(
    typeof value === 'string' && value.trim().endsWith('%')
      ? value.trim().slice(0, -1)
      : value,
  );
  if (number === null) return fallback;

  const digits = Number.isFinite(fractionDigits)
    ? Math.min(Math.max(Math.trunc(fractionDigits), 0), 4)
    : 1;
  return `${getPercentFormatter(digits).format(number)}%`;
}
