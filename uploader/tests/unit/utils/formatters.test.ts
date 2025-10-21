/**
 * Unit tests for formatter utilities
 */

import { formatFileSize, parseError } from '../../../uploader2/utils/formatters';

describe('Formatters', () => {
  describe('formatFileSize', () => {
    test('should format 0 bytes', () => {
      expect(formatFileSize(0)).toBe('0 Bytes');
    });

    test('should format bytes correctly', () => {
      expect(formatFileSize(100)).toBe('100 Bytes');
    });

    test('should format kilobytes correctly', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    test('should format megabytes correctly', () => {
      expect(formatFileSize(1048576)).toBe('1 MB');
    });

    test('should format gigabytes correctly', () => {
      expect(formatFileSize(1073741824)).toBe('1 GB');
    });
  });

  describe('parseError', () => {
    test('should parse string errors', () => {
      expect(parseError('Test error')).toBe('Test error');
    });

    test('should parse file size errors', () => {
      const error = new Error('Maximum file size exceeded');
      expect(parseError(error)).toBe('File size exceeds limit');
    });

    test('should parse permission errors', () => {
      const error = new Error('Insufficient privilege to access annotation');
      expect(parseError(error)).toBe('Permission denied');
    });

    test('should parse network errors', () => {
      const error = new Error('Network timeout occurred');
      expect(parseError(error)).toBe('Network error');
    });

    test('should return generic message for unknown errors', () => {
      expect(parseError({})).toBe('Upload failed');
    });

    test('should handle error objects with message property', () => {
      const error = { message: 'Custom error message' };
      expect(parseError(error)).toBe('Custom error message');
    });
  });
});
