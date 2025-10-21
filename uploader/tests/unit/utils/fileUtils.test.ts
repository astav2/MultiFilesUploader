/**
 * Unit tests for file utilities
 */

import { toBase64String, getElementById } from '../../../uploader2/utils/fileUtils';

describe('File Utils', () => {
  describe('toBase64String', () => {
    test('should convert file to base64 string', (done) => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });

      toBase64String(file, (convertedFile, base64String) => {
        expect(convertedFile).toBe(file);
        expect(base64String).toBeTruthy();
        expect(base64String).toContain('base64,');
        done();
      });
    });

    test('should call callback with file and base64 string', (done) => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      toBase64String(file, (convertedFile, base64String) => {
        expect(convertedFile).toBe(file);
        expect(typeof base64String).toBe('string');
        expect(base64String.length).toBeGreaterThan(0);
        done();
      });
    });

    test('should handle empty files', (done) => {
      const file = new File([], 'empty.txt', { type: 'text/plain' });

      toBase64String(file, (convertedFile, base64String) => {
        expect(convertedFile).toBe(file);
        expect(base64String).toBeTruthy();
        done();
      });
    });
  });

  describe('getElementById', () => {
    beforeEach(() => {
      document.body.innerHTML = '';
    });

    test('should find element by ID', () => {
      const div = document.createElement('div');
      div.id = 'test-element';
      document.body.appendChild(div);

      const element = getElementById('test-element');
      expect(element).toBe(div);
    });

    test('should return null for non-existent ID', () => {
      const element = getElementById('non-existent');
      expect(element).toBeNull();
    });

    test('should return correct element when multiple elements exist', () => {
      const div1 = document.createElement('div');
      div1.id = 'element1';
      const div2 = document.createElement('div');
      div2.id = 'element2';

      document.body.appendChild(div1);
      document.body.appendChild(div2);

      const element = getElementById('element2');
      expect(element).toBe(div2);
    });
  });
});
