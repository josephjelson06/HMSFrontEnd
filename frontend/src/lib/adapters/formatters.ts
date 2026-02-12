/**
 * Format a cent-denominated amount into a locale-aware currency string.
 *
 * @param cents  Amount in cents (e.g. 150000 = ₹1,500.00)
 * @param currency  ISO 4217 currency code (default: "INR")
 * @param locale  BCP 47 locale tag (default: "en-IN")
 */
export function formatCurrency(
  cents?: number | null,
  currency = "INR",
  locale = "en-IN"
): string {
  const value = typeof cents === "number" ? cents / 100 : 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

/**
 * Convenience alias — formats cents as INR.
 * Prefer `formatCurrency(cents, entity.currency)` for multi-currency support.
 */
export function centsToInr(cents?: number | null): string {
  return formatCurrency(cents, "INR", "en-IN");
}

export function toUiStatus(value?: string | null): string {
  if (!value) return "Unknown";
  return value
    .replace(/_/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function toUiDate(value?: string | null): string {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}
