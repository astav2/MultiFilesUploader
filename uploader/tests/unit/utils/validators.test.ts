/**
 * Unit tests for validator utilities
 */

import { validateFileSize, validateFileList } from '../../../uploader2/utils/validators';

describe('Validators', () => {
  describe('validateFileSize', () => {
    test('should return true for files under max size', () => {
      const maxSizeInMB = 5;
      const file = new File(['x'.repeat(3 * 1024 * 1024)], 'test.txt'); // 3 MB
      expect(validateFileSize(file, maxSizeInMB)).toBe(true);
    });

    test('should return false for files over max size', () => {
      const maxSizeInMB = 5;
      const file = new File(['x'.repeat(10 * 1024 * 1024)], 'test.txt'); // 10 MB
      expect(validateFileSize(file, maxSizeInMB)).toBe(false);
    });

    test('should return true for files exactly at max size', () => {
      const maxSizeInMB = 5;
      const file = new File(['x'.repeat(5 * 1024 * 1024)], 'test.txt'); // 5 MB
      expect(validateFileSize(file, maxSizeInMB)).toBe(true);
    });

    test('should return true for zero-byte files', () => {
      const maxSizeInMB = 5;
      const file = new File([], 'empty.txt'); // 0 bytes
      expect(validateFileSize(file, maxSizeInMB)).toBe(true);
    });

    test('should use default max size of 32MB', () => {
      const file = new File(['x'.repeat(30 * 1024 * 1024)], 'test.txt'); // 30 MB
      expect(validateFileSize(file)).toBe(true);
    });
  });

  describe('validateFileList', () => {
    test('should return true for non-empty file list', () => {
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(new File(['content'], 'test.txt'));
      expect(validateFileList(dataTransfer.files)).toBe(true);
    });

    test('should return false for empty file list', () => {
      const dataTransfer = new DataTransfer();
      expect(validateFileList(dataTransfer.files)).toBe(false);
    });

    test('should return false for null', () => {
      expect(validateFileList(null)).toBe(false);
    });
  });
});
