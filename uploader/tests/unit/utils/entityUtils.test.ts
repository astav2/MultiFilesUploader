/**
 * Unit tests for entity utilities
 */

import { getCollectionNameFromLogicalName } from '../../../uploader2/utils/entityUtils';

describe('Entity Utils', () => {
  describe('getCollectionNameFromLogicalName', () => {
    test('should pluralize entity name without s', () => {
      expect(getCollectionNameFromLogicalName('account')).toBe('accounts');
      expect(getCollectionNameFromLogicalName('contact')).toBe('contacts');
    });

    test('should handle entity names ending with s', () => {
      expect(getCollectionNameFromLogicalName('business')).toBe('businesses');
    });

    test('should handle entity names ending with y', () => {
      expect(getCollectionNameFromLogicalName('opportunity')).toBe('opportunities');
      expect(getCollectionNameFromLogicalName('territory')).toBe('territories');
    });

    test('should handle special cases', () => {
      expect(getCollectionNameFromLogicalName('activity')).toBe('activities');
    });

    test('should handle entity names ending with x', () => {
      expect(getCollectionNameFromLogicalName('index')).toBe('indexes');
    });
  });
});
