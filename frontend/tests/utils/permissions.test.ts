import { describe, it, expect } from 'vitest';
import {
  hasPermission,
  canManageUsers,
  canManageAreas,
  canViewAllExams,
  canCreateExams,
  canViewAreaExams,
} from '../../utils/permissions';

describe('Permissions Utils', () => {
  describe('hasPermission', () => {
    it('should return true when user level meets minimum requirement', () => {
      expect(hasPermission(3, 2)).toBe(true);
      expect(hasPermission(2, 2)).toBe(true);
      expect(hasPermission(3, 1)).toBe(true);
    });

    it('should return false when user level is below minimum requirement', () => {
      expect(hasPermission(1, 2)).toBe(false);
      expect(hasPermission(2, 3)).toBe(false);
      expect(hasPermission(1, 3)).toBe(false);
    });

    it('should handle edge cases', () => {
      expect(hasPermission(1, 1)).toBe(true);
      expect(hasPermission(0, 1)).toBe(false);
    });
  });

  describe('canManageUsers', () => {
    it('should return true only for level 3 users', () => {
      expect(canManageUsers(3)).toBe(true);
      expect(canManageUsers(2)).toBe(false);
      expect(canManageUsers(1)).toBe(false);
    });
  });

  describe('canManageAreas', () => {
    it('should return true only for level 3 users', () => {
      expect(canManageAreas(3)).toBe(true);
      expect(canManageAreas(2)).toBe(false);
      expect(canManageAreas(1)).toBe(false);
    });
  });

  describe('canViewAllExams', () => {
    it('should return true for level 3 users', () => {
      expect(canViewAllExams(3)).toBe(true);
      expect(canViewAllExams(2)).toBe(false);
      expect(canViewAllExams(1)).toBe(false);
    });
  });

  describe('canCreateExams', () => {
    it('should return true for all user levels', () => {
      expect(canCreateExams(1)).toBe(true);
      expect(canCreateExams(2)).toBe(true);
      expect(canCreateExams(3)).toBe(true);
    });

    it('should return false for invalid levels', () => {
      expect(canCreateExams(0)).toBe(false);
    });
  });

  describe('canViewAreaExams', () => {
    it('should return true for level 2 and 3 users', () => {
      expect(canViewAreaExams(2)).toBe(true);
      expect(canViewAreaExams(3)).toBe(true);
      expect(canViewAreaExams(1)).toBe(false);
    });
  });
});
