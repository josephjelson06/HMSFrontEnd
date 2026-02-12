import { describe, it, expect, beforeEach } from 'vitest';
import { getCsrfToken } from '@/lib/utils/csrf';

describe('getCsrfToken', () => {
  beforeEach(() => {
    // Clear cookies before each test
    Object.defineProperty(document, 'cookie', {
      writable: true,
      value: '',
    });
  });

  it('returns null when no csrf_token cookie exists', () => {
    document.cookie = 'session=abc123';
    expect(getCsrfToken()).toBeNull();
  });

  it('extracts csrf_token from cookies', () => {
    document.cookie = 'csrf_token=my-token-value; session=abc123';
    expect(getCsrfToken()).toBe('my-token-value');
  });

  it('handles URL-encoded token values', () => {
    document.cookie = 'csrf_token=token%20with%20spaces';
    expect(getCsrfToken()).toBe('token with spaces');
  });

  it('returns null when cookie string is empty', () => {
    document.cookie = '';
    expect(getCsrfToken()).toBeNull();
  });
});
