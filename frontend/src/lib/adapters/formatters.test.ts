import { describe, it, expect } from 'vitest';
import { formatCurrency, centsToInr, toUiStatus, toUiDate } from '@/lib/adapters/formatters';

describe('formatCurrency', () => {
  it('formats cents to INR by default', () => {
    const result = formatCurrency(150000);
    // 150000 cents = ₹1,500.00
    expect(result).toContain('1,500');
  });

  it('treats null/undefined as 0', () => {
    expect(formatCurrency(null)).toContain('0');
    expect(formatCurrency(undefined)).toContain('0');
  });

  it('formats with different currency codes', () => {
    const result = formatCurrency(99900, 'USD', 'en-US');
    expect(result).toContain('999');
  });

  it('handles zero cents', () => {
    const result = formatCurrency(0);
    expect(result).toContain('0');
  });
});

describe('centsToInr', () => {
  it('is an alias for formatCurrency with INR', () => {
    expect(centsToInr(100000)).toBe(formatCurrency(100000, 'INR', 'en-IN'));
  });

  it('handles null input', () => {
    expect(centsToInr(null)).toBe(formatCurrency(null));
  });
});

describe('toUiStatus', () => {
  it('capitalizes and replaces underscores', () => {
    expect(toUiStatus('checked_in')).toBe('Checked In');
  });

  it('handles multi-underscore strings', () => {
    expect(toUiStatus('pending_approval_review')).toBe('Pending Approval Review');
  });

  it('returns "Unknown" for null/undefined/empty', () => {
    expect(toUiStatus(null)).toBe('Unknown');
    expect(toUiStatus(undefined)).toBe('Unknown');
    expect(toUiStatus('')).toBe('Unknown');
  });

  it('trims whitespace', () => {
    expect(toUiStatus('  active  ')).toBe('Active');
  });

  it('collapses multiple spaces', () => {
    expect(toUiStatus('no   show')).toBe('No Show');
  });
});

describe('toUiDate', () => {
  it('formats ISO date to en-IN short format', () => {
    const result = toUiDate('2025-06-15T10:00:00Z');
    // Should contain day, short month, year
    expect(result).toMatch(/15.*Jun.*2025/);
  });

  it('returns "N/A" for null/undefined', () => {
    expect(toUiDate(null)).toBe('N/A');
    expect(toUiDate(undefined)).toBe('N/A');
  });

  it('returns original string for invalid dates', () => {
    expect(toUiDate('not-a-date')).toBe('not-a-date');
  });

  it('returns "N/A" for empty string', () => {
    expect(toUiDate('')).toBe('N/A');
  });
});
