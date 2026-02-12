import { describe, it, expect } from 'vitest';
import { toUserFacingApiError } from '@/lib/ui/errors';

describe('toUserFacingApiError', () => {
  describe('status code fallbacks', () => {
    it('returns status-based message when response is empty', () => {
      expect(toUserFacingApiError(401, '')).toBe(
        'Your session has expired. Please sign in again.'
      );
    });

    it('returns fallback for unknown status codes', () => {
      expect(toUserFacingApiError(418, '')).toBe(
        'Request failed. Please try again.'
      );
    });

    it.each([
      [400, 'Request could not be processed. Please verify input and retry.'],
      [403, 'You do not have permission to perform this action.'],
      [404, 'Requested resource was not found.'],
      [409, 'The request conflicts with current data. Refresh and try again.'],
      [422, 'Validation failed. Please review the fields and retry.'],
      [429, 'Too many requests. Please wait and try again.'],
      [500, 'Server error. Please try again in a moment.'],
      [502, 'Service is temporarily unavailable. Please try again.'],
      [503, 'Service is temporarily unavailable. Please try again.'],
      [504, 'The request timed out. Please try again.'],
    ])('maps status %d correctly', (status, expected) => {
      expect(toUserFacingApiError(status, '')).toBe(expected);
    });
  });

  describe('JSON response parsing', () => {
    it('extracts "detail" string (FastAPI style)', () => {
      const body = JSON.stringify({ detail: 'Email already exists.' });
      expect(toUserFacingApiError(400, body)).toBe('Email already exists.');
    });

    it('extracts "message" string (Flask style)', () => {
      const body = JSON.stringify({ message: 'Invalid credentials.' });
      expect(toUserFacingApiError(401, body)).toBe('Invalid credentials.');
    });

    it('extracts "error" string', () => {
      const body = JSON.stringify({ error: 'Not authorized.' });
      expect(toUserFacingApiError(403, body)).toBe('Not authorized.');
    });

    it('joins Pydantic validation errors', () => {
      const body = JSON.stringify({
        detail: [
          { msg: 'Field required', loc: ['body', 'email'] },
          { msg: 'Invalid format', loc: ['body', 'phone'] },
        ],
      });
      expect(toUserFacingApiError(422, body)).toBe(
        'Field required; Invalid format'
      );
    });

    it('falls back to status message for empty detail array', () => {
      const body = JSON.stringify({ detail: [] });
      expect(toUserFacingApiError(422, body)).toBe(
        'Validation failed. Please review the fields and retry.'
      );
    });
  });

  describe('sanitization', () => {
    it('rejects messages starting with {', () => {
      const body = '{"nested": "json"}';
      // The JSON parses, but the `nested` key won't match detail/message/error,
      // so it falls back to status
      expect(toUserFacingApiError(400, body)).toBe(
        'Request could not be processed. Please verify input and retry.'
      );
    });

    it('rejects messages starting with <', () => {
      expect(toUserFacingApiError(500, '<html>Error</html>')).toBe(
        'Server error. Please try again in a moment.'
      );
    });

    it('rejects messages longer than 180 chars', () => {
      const longMsg = JSON.stringify({ message: 'x'.repeat(200) });
      expect(toUserFacingApiError(400, longMsg)).toBe(
        'Request could not be processed. Please verify input and retry.'
      );
    });

    it('trims whitespace from messages', () => {
      const body = JSON.stringify({ message: '  Trimmed message  ' });
      expect(toUserFacingApiError(400, body)).toBe('Trimmed message');
    });
  });

  describe('plain text responses', () => {
    it('uses plain text if it passes sanitization', () => {
      expect(toUserFacingApiError(500, 'Database connection failed')).toBe(
        'Database connection failed'
      );
    });

    it('falls back to status for HTML responses', () => {
      expect(toUserFacingApiError(502, '<html><body>502</body></html>')).toBe(
        'Service is temporarily unavailable. Please try again.'
      );
    });
  });
});
