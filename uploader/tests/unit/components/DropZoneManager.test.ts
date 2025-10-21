/**
 * Unit tests for DropZoneManager component
 */

import { DropZoneManager } from '../../../uploader2/components/DropZone/DropZoneManager';

describe('DropZoneManager', () => {
  let manager: DropZoneManager;
  let dropZoneElement: HTMLElement;
  let onFilesDropSpy: jest.Mock;

  beforeEach(() => {
    document.body.innerHTML = '';
    dropZoneElement = document.createElement('div');
    dropZoneElement.id = 'drop-zone';
    document.body.appendChild(dropZoneElement);

    onFilesDropSpy = jest.fn();
    manager = new DropZoneManager();
    manager.init(dropZoneElement, onFilesDropSpy);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('Drag Over', () => {
    test('should add drag-over class on drag over', () => {
      const event = new DragEvent('dragover', {
        bubbles: true,
        cancelable: true
      });

      dropZoneElement.dispatchEvent(event);

      expect(dropZoneElement.classList.contains('drag-over')).toBe(true);
    });
  });

  describe('Drag Leave', () => {
    test('should remove drag-over class on drag leave', () => {
      dropZoneElement.classList.add('drag-over');

      const event = new DragEvent('dragleave', {
        bubbles: true,
        cancelable: true
      });

      dropZoneElement.dispatchEvent(event);

      expect(dropZoneElement.classList.contains('drag-over')).toBe(false);
    });
  });

  describe('File Drop', () => {
    test('should handle file drop', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);

      const event = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: dataTransfer
      });

      dropZoneElement.dispatchEvent(event);

      expect(onFilesDropSpy).toHaveBeenCalled();
      expect(onFilesDropSpy).toHaveBeenCalledWith(expect.any(FileList));
    });

    test('should remove drag-over class after drop', () => {
      dropZoneElement.classList.add('drag-over');

      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);

      const event = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: dataTransfer
      });

      dropZoneElement.dispatchEvent(event);

      expect(dropZoneElement.classList.contains('drag-over')).toBe(false);
    });

    test('should not call callback when no files dropped', () => {
      const dataTransfer = new DataTransfer();
      const event = new DragEvent('drop', {
        bubbles: true,
        cancelable: true,
        dataTransfer: dataTransfer
      });

      dropZoneElement.dispatchEvent(event);

      expect(onFilesDropSpy).not.toHaveBeenCalled();
    });
  });
});
