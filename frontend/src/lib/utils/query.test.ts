import { describe, it, expect } from 'vitest';
import { buildQueryString } from '@/lib/utils/query';

describe('buildQueryString', () => {
  it('returns empty string for undefined', () => {
    expect(buildQueryString(undefined)).toBe('');
  });

  it('returns empty string for empty object', () => {
    expect(buildQueryString({})).toBe('');
  });

  it('builds query string from params', () => {
    const result = buildQueryString({ page: 1, limit: 20 });
    expect(result).toBe('?page=1&limit=20');
  });

  it('skips null values', () => {
    const result = buildQueryString({ page: 1, status: null });
    expect(result).toBe('?page=1');
  });

  it('skips undefined values', () => {
    const result = buildQueryString({ page: 1, status: undefined });
    expect(result).toBe('?page=1');
  });

  it('skips empty string values', () => {
    const result = buildQueryString({ page: 1, search: '' });
    expect(result).toBe('?page=1');
  });

  it('includes boolean values', () => {
    const result = buildQueryString({ active: true, archived: false });
    expect(result).toBe('?active=true&archived=false');
  });

  it('includes zero as a valid value', () => {
    const result = buildQueryString({ offset: 0 });
    expect(result).toBe('?offset=0');
  });

  it('converts numbers to strings', () => {
    const result = buildQueryString({ page: 3 });
    expect(result).toBe('?page=3');
  });
});
