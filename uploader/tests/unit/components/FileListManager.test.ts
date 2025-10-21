/**
 * Unit tests for FileListManager component
 */

import { FileListManager } from '../../../uploader2/components/FileList/FileListManager';
import { UploadStatus } from '../../../uploader2/types';

describe('FileListManager', () => {
  let manager: FileListManager;
  let listElement: HTMLOListElement;
  let watermarkElement: HTMLElement;
  let notifySpy: jest.Mock;

  beforeEach(() => {
    document.body.innerHTML = '';
    listElement = document.createElement('ol');
    listElement.id = 'catchedfileslist';
    watermarkElement = document.createElement('div');
    watermarkElement.id = 'watermarkdiv';
    watermarkElement.style.display = 'block';

    notifySpy = jest.fn();
    manager = new FileListManager(notifySpy);
    manager.init(listElement, watermarkElement);

    document.body.appendChild(listElement);
    document.body.appendChild(watermarkElement);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('Initialization', () => {
    test('should initialize with empty file list', () => {
      expect(manager.getAllFiles()).toEqual([]);
    });
  });

  describe('Adding Files', () => {
    test('should add single file', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileList = createFileList([file]);

      manager.addFiles(fileList);

      expect(manager.getAllFiles().length).toBe(1);
      expect(listElement.children.length).toBe(1);
      expect(notifySpy).toHaveBeenCalledWith('1 file(s) added', 'success');
    });

    test('should add multiple files', () => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' }),
        new File(['content3'], 'test3.txt', { type: 'text/plain' })
      ];
      const fileList = createFileList(files);

      manager.addFiles(fileList);

      expect(manager.getAllFiles().length).toBe(3);
      expect(listElement.children.length).toBe(3);
      expect(notifySpy).toHaveBeenCalledWith('3 file(s) added', 'success');
    });

    test('should hide watermark when files are added', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileList = createFileList([file]);

      manager.addFiles(fileList);

      expect(watermarkElement.style.display).toBe('none');
    });
  });

  describe('File Status', () => {
    beforeEach(() => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileList = createFileList([file]);
      manager.addFiles(fileList);
    });

    test('should update file status to uploading', () => {
      const files = manager.getAllFiles();
      const fileId = files[0].id;

      manager.updateFileStatus(fileId, UploadStatus.UPLOADING, 50);

      const updatedFile = manager.getAllFiles()[0];
      expect(updatedFile.status).toBe(UploadStatus.UPLOADING);
      expect(updatedFile.progress).toBe(50);
    });

    test('should update file status to completed', () => {
      const files = manager.getAllFiles();
      const fileId = files[0].id;

      manager.updateFileStatus(fileId, UploadStatus.COMPLETED, 100);

      const updatedFile = manager.getAllFiles()[0];
      expect(updatedFile.status).toBe(UploadStatus.COMPLETED);
      expect(updatedFile.progress).toBe(100);
    });

    test('should update file status to failed with error', () => {
      const files = manager.getAllFiles();
      const fileId = files[0].id;

      manager.updateFileStatus(fileId, UploadStatus.FAILED, 0, 'Upload failed');

      const updatedFile = manager.getAllFiles()[0];
      expect(updatedFile.status).toBe(UploadStatus.FAILED);
      expect(updatedFile.error).toBe('Upload failed');
    });
  });

  describe('Querying Files', () => {
    beforeEach(() => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' }),
        new File(['content3'], 'test3.txt', { type: 'text/plain' })
      ];
      const fileList = createFileList(files);
      manager.addFiles(fileList);
    });

    test('should get files by status', () => {
      const files = manager.getAllFiles();

      manager.updateFileStatus(files[0].id, UploadStatus.UPLOADING, 50);
      manager.updateFileStatus(files[1].id, UploadStatus.COMPLETED, 100);

      const pendingFiles = manager.getFilesByStatus(UploadStatus.PENDING);
      const uploadingFiles = manager.getFilesByStatus(UploadStatus.UPLOADING);
      const completedFiles = manager.getFilesByStatus(UploadStatus.COMPLETED);

      expect(pendingFiles.length).toBe(1);
      expect(uploadingFiles.length).toBe(1);
      expect(completedFiles.length).toBe(1);
    });

    test('should check if has uploading files', () => {
      expect(manager.hasUploadingFiles()).toBe(false);

      const files = manager.getAllFiles();
      manager.updateFileStatus(files[0].id, UploadStatus.UPLOADING, 50);

      expect(manager.hasUploadingFiles()).toBe(true);
    });
  });

  describe('Clearing Files', () => {
    beforeEach(() => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' })
      ];
      const fileList = createFileList(files);
      manager.addFiles(fileList);
    });

    test('should clear all files', () => {
      manager.clearAll();

      expect(manager.getAllFiles().length).toBe(0);
      expect(listElement.children.length).toBe(0);
    });

    test('should show watermark after clearing', () => {
      manager.clearAll();

      expect(watermarkElement.style.display).toBe('block');
    });
  });
});

// Helper function to create FileList from File array
function createFileList(files: File[]): FileList {
  const dataTransfer = new DataTransfer();
  files.forEach(file => dataTransfer.items.add(file));
  return dataTransfer.files;
}
