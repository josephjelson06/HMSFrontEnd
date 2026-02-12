import { describe, it, expect } from 'vitest';
import { hasPermission } from '@/lib/utils/permissions';

describe('hasPermission', () => {
  describe('exact match', () => {
    it('returns true for exact match', () => {
      expect(hasPermission(['admin:hotels:read'], 'admin:hotels:read')).toBe(true);
    });

    it('returns false for no match', () => {
      expect(hasPermission(['admin:hotels:read'], 'admin:hotels:write')).toBe(false);
    });

    it('returns false for empty permissions', () => {
      expect(hasPermission([], 'admin:hotels:read')).toBe(false);
    });
  });

  describe('global wildcard', () => {
    it('"*" grants any permission', () => {
      expect(hasPermission(['*'], 'admin:hotels:read')).toBe(true);
      expect(hasPermission(['*'], 'hotel:guests:write')).toBe(true);
    });
  });

  describe('segment wildcard', () => {
    it('wildcard action matches any action', () => {
      expect(hasPermission(['admin:hotels:*'], 'admin:hotels:read')).toBe(true);
      expect(hasPermission(['admin:hotels:*'], 'admin:hotels:write')).toBe(true);
      expect(hasPermission(['admin:hotels:*'], 'admin:hotels:delete')).toBe(true);
    });

    it('wildcard resource matches any resource', () => {
      expect(hasPermission(['admin:*:read'], 'admin:hotels:read')).toBe(true);
      expect(hasPermission(['admin:*:read'], 'admin:kiosks:read')).toBe(true);
    });

    it('wildcard scope matches any scope', () => {
      expect(hasPermission(['*:hotels:read'], 'admin:hotels:read')).toBe(true);
      expect(hasPermission(['*:hotels:read'], 'hotel:hotels:read')).toBe(true);
    });

    it('does not match across different segment counts', () => {
      expect(hasPermission(['admin:hotels:*'], 'admin:hotels')).toBe(false);
    });
  });

  describe('prefix wildcard (shorter grant)', () => {
    it('admin:* grants any admin permission', () => {
      expect(hasPermission(['admin:*'], 'admin:hotels:read')).toBe(true);
      expect(hasPermission(['admin:*'], 'admin:kiosks:write')).toBe(true);
    });

    it('hotel:* grants any hotel permission', () => {
      expect(hasPermission(['hotel:*'], 'hotel:guests:read')).toBe(true);
    });

    it('prefix mismatch does not grant', () => {
      expect(hasPermission(['admin:*'], 'hotel:guests:read')).toBe(false);
    });
  });

  describe('multiple permissions', () => {
    it('returns true if any permission matches', () => {
      const perms = ['admin:hotels:read', 'admin:kiosks:read', 'admin:plans:write'];
      expect(hasPermission(perms, 'admin:kiosks:read')).toBe(true);
    });

    it('returns false if none match', () => {
      const perms = ['admin:hotels:read', 'admin:kiosks:read'];
      expect(hasPermission(perms, 'admin:users:write')).toBe(false);
    });
  });
});
