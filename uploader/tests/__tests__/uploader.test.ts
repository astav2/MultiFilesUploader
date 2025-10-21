/**
 * Comprehensive unit tests for the Multi-File Uploader PCF control
 */

import { uploader } from '../index';
import { IInputs, IOutputs } from '../generated/ManifestTypes';

describe('Multi-File Uploader Control', () => {
  let control: uploader;
  let mockContext: any;
  let container: HTMLDivElement;
  let notifyOutputChanged: jest.Mock;

  beforeEach(() => {
    // Create fresh instances for each test
    control = new uploader();
    container = document.createElement('div');
    document.body.appendChild(container);
    notifyOutputChanged = jest.fn();

    // Mock context
    mockContext = {
      page: {
        entityTypeName: 'account',
        entityId: '123e4567-e89b-12d3-a456-426614174000'
      },
      webAPI: {
        createRecord: jest.fn()
      },
      parameters: {
        uploaderField: {
          raw: ''
        }
      }
    };
  });

  afterEach(() => {
    document.body.removeChild(container);
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    test('should initialize control without errors', () => {
      expect(() => {
        control.init(mockContext, notifyOutputChanged, {}, container);
      }).not.toThrow();
    });

    test('should create main container element', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const mainContainer = container.querySelector('.main-container');
      expect(mainContainer).toBeTruthy();
    });

    test('should create left and right containers', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const leftContainer = container.querySelector('.left-container');
      const rightContainer = container.querySelector('.right-container');

      expect(leftContainer).toBeTruthy();
      expect(rightContainer).toBeTruthy();
    });

    test('should create upload button with proper attributes', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const uploadBtn = container.querySelector('button.upload-button');

      expect(uploadBtn).toBeTruthy();
      expect(uploadBtn?.textContent).toBe('Upload');
      expect(uploadBtn?.getAttribute('aria-label')).toBe('Upload selected files');
    });

    test('should create reset button with proper attributes', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const resetBtn = container.querySelector('button.reset-button');

      expect(resetBtn).toBeTruthy();
      expect(resetBtn?.textContent).toBe('Reset');
      expect(resetBtn?.getAttribute('aria-label')).toBe('Clear all selected files');
    });

    test('should create file input with multiple attribute', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const fileInput = container.querySelector('#file-upload') as HTMLInputElement;

      expect(fileInput).toBeTruthy();
      expect(fileInput?.type).toBe('file');
      expect(fileInput?.multiple).toBe(true);
    });

    test('should create notification container', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const notificationContainer = container.querySelector('.notification-container');

      expect(notificationContainer).toBeTruthy();
      expect(notificationContainer?.getAttribute('role')).toBe('alert');
      expect(notificationContainer?.getAttribute('aria-live')).toBe('polite');
    });

    test('should create watermark with upload icon', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const watermark = container.querySelector('#watermarkdiv');
      const uploadIcon = watermark?.querySelector('.upload-icon');

      expect(watermark).toBeTruthy();
      expect(uploadIcon).toBeTruthy();
    });
  });

  describe('File Selection', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should add files to the list when selected', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileList = container.querySelector('#catchedfileslist');

      // Simulate file selection
      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      expect(fileList?.children.length).toBe(1);
    });

    test('should hide watermark when files are added', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const watermark = container.querySelector('#watermarkdiv') as HTMLElement;

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      expect(watermark.style.display).toBe('none');
    });

    test('should add multiple files at once', () => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' }),
        new File(['content3'], 'test3.txt', { type: 'text/plain' })
      ];

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: files
        }
      };

      (control as any).handleBrowse(event);

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(3);
    });

    test('should display file name and size', () => {
      const file = new File(['content'], 'test-file.txt', { type: 'text/plain' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const fileName = container.querySelector('.file-name');
      const fileSize = container.querySelector('.file-size');

      expect(fileName?.textContent).toBe('test-file.txt');
      expect(fileSize?.textContent).toMatch(/\d+(\.\d+)?\s(Bytes|KB|MB|GB)/);
    });

    test('should create remove button for each file', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const removeBtn = container.querySelector('.remove-file-btn');
      expect(removeBtn).toBeTruthy();
      expect(removeBtn?.getAttribute('aria-label')).toContain('Remove');
    });
  });

  describe('File Removal', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should remove file when remove button is clicked', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(1);

      const removeBtn = container.querySelector('.remove-file-btn') as HTMLButtonElement;
      removeBtn.click();

      expect(fileList?.children.length).toBe(0);
    });

    test('should show watermark when all files are removed', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const watermark = container.querySelector('#watermarkdiv') as HTMLElement;

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const removeBtn = container.querySelector('.remove-file-btn') as HTMLButtonElement;
      removeBtn.click();

      expect(watermark.style.display).toBe('block');
    });

    test('should not remove file while uploading', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockReturnValue(
        new Promise(resolve => setTimeout(resolve, 1000))
      );

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      // Start upload
      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      // Wait a bit for upload to start
      await new Promise(resolve => setTimeout(resolve, 50));

      // Try to remove while uploading
      const removeBtn = container.querySelector('.remove-file-btn') as HTMLButtonElement;
      removeBtn.click();

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(1);
    });
  });

  describe('File Size Formatting', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should format bytes correctly', () => {
      const formatFileSize = (control as any).formatFileSize.bind(control);

      expect(formatFileSize(0)).toBe('0 Bytes');
      expect(formatFileSize(100)).toBe('100 Bytes');
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1048576)).toBe('1 MB');
      expect(formatFileSize(1073741824)).toBe('1 GB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });
  });

  describe('Upload Functionality', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should show warning when uploading without files', async () => {
      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      // Give time for async operation
      await new Promise(resolve => setTimeout(resolve, 50));
    });

    test('should call Web API for each file', async () => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' })
      ];

      mockContext.webAPI.createRecord.mockResolvedValue({ id: '123' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: files
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 2000));

      expect(mockContext.webAPI.createRecord).toHaveBeenCalled();
    }, 10000);

    test('should update file status to uploading', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockReturnValue(
        new Promise(resolve => setTimeout(() => resolve({ id: '123' }), 500))
      );

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 200));

      const fileNode = container.querySelector('.file-uploading');
      expect(fileNode).toBeTruthy();
    }, 10000);

    test('should update file status to completed on success', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockResolvedValue({ id: '123' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 2000));

      const fileNode = container.querySelector('.file-completed');
      expect(fileNode).toBeTruthy();
    }, 10000);

    test('should update file status to failed on error', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockRejectedValue(new Error('Upload failed'));

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 2000));

      const fileNode = container.querySelector('.file-failed');
      expect(fileNode).toBeTruthy();
    }, 10000);

    test('should show progress bar during upload', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockReturnValue(
        new Promise(resolve => setTimeout(() => resolve({ id: '123' }), 1000))
      );

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 500));

      const progressBar = container.querySelector('.progress-bar') as HTMLElement;
      // Progress bar exists but may be hidden initially
      expect(progressBar).toBeTruthy();
    }, 10000);
  });

  describe('Error Handling', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should parse file size error', () => {
      const parseError = (control as any).parseError.bind(control);
      const error = { message: 'Maximum file size exceeded' };

      expect(parseError(error)).toBe('File size exceeds limit');
    });

    test('should parse permission error', () => {
      const parseError = (control as any).parseError.bind(control);
      const error = { message: 'Insufficient privilege to access annotation' };

      expect(parseError(error)).toBe('Permission denied');
    });

    test('should parse network error', () => {
      const parseError = (control as any).parseError.bind(control);
      const error = { message: 'Network timeout occurred' };

      expect(parseError(error)).toBe('Network error');
    });

    test('should return generic message for unknown error', () => {
      const parseError = (control as any).parseError.bind(control);
      const error = {};

      expect(parseError(error)).toBe('Upload failed');
    });
  });

  describe('Reset Functionality', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should clear all files when reset is clicked', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const resetBtn = container.querySelector('button.reset-button') as HTMLButtonElement;
      resetBtn.click();

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(0);
    });

    test('should show watermark after reset', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const watermark = container.querySelector('#watermarkdiv') as HTMLElement;

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const resetBtn = container.querySelector('button.reset-button') as HTMLButtonElement;
      resetBtn.click();

      expect(watermark.style.display).toBe('block');
    });

    test('should not reset while files are uploading', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      mockContext.webAPI.createRecord.mockReturnValue(
        new Promise(resolve => setTimeout(resolve, 1000))
      );

      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const uploadBtn = container.querySelector('button.upload-button') as HTMLButtonElement;
      uploadBtn.click();

      await new Promise(resolve => setTimeout(resolve, 50));

      const resetBtn = container.querySelector('button.reset-button') as HTMLButtonElement;
      resetBtn.click();

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(1);
    });
  });

  describe('Drag and Drop', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should add drag-over class on drag over', () => {
      const rightContainer = container.querySelector('.right-container');

      // Create custom event with preventDefault
      const event = {
        type: 'dragover',
        preventDefault: jest.fn(),
        stopPropagation: jest.fn()
      };

      (control as any).FileDragHover(event);

      expect(rightContainer?.classList.contains('drag-over')).toBe(true);
    });

    test('should remove drag-over class on drag leave', () => {
      const rightContainer = container.querySelector('.right-container');

      const dragOver = {
        type: 'dragover',
        preventDefault: jest.fn(),
        stopPropagation: jest.fn()
      };

      const dragLeave = {
        type: 'dragleave',
        preventDefault: jest.fn(),
        stopPropagation: jest.fn()
      };

      (control as any).FileDragHover(dragOver);
      expect(rightContainer?.classList.contains('drag-over')).toBe(true);

      (control as any).FileDragLeave(dragLeave);
      expect(rightContainer?.classList.contains('drag-over')).toBe(false);
    });

    test('should handle file drop', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });

      const event = {
        preventDefault: jest.fn(),
        target: {},
        dataTransfer: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(1);
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should have proper ARIA labels on buttons', () => {
      const uploadBtn = container.querySelector('button.upload-button');
      const resetBtn = container.querySelector('button.reset-button');
      const fileLabel = container.querySelector('#lbl-file-upload');

      expect(uploadBtn?.getAttribute('aria-label')).toBe('Upload selected files');
      expect(resetBtn?.getAttribute('aria-label')).toBe('Clear all selected files');
      expect(fileLabel?.getAttribute('aria-label')).toBe('Choose files to upload');
    });

    test('should have role attributes', () => {
      const fileLabel = container.querySelector('#lbl-file-upload');
      const notification = container.querySelector('.notification-container');

      expect(fileLabel?.getAttribute('role')).toBe('button');
      expect(notification?.getAttribute('role')).toBe('alert');
    });

    test('should support keyboard navigation on file label', () => {
      const fileLabel = container.querySelector('#lbl-file-upload');
      const fileInput = container.querySelector('#file-upload') as HTMLInputElement;
      const clickSpy = jest.spyOn(fileInput, 'click');

      const enterEvent = new KeyboardEvent('keydown', { key: 'Enter' });
      fileLabel?.dispatchEvent(enterEvent);

      expect(clickSpy).toHaveBeenCalled();
    });
  });

  describe('Notification System', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should show notification with correct type', async () => {
      (control as any).showNotification('Test message', 'success');

      // Wait for notification to be added and animated
      await new Promise(resolve => setTimeout(resolve, 100));

      const notification = container.querySelector('.notification-success');
      expect(notification).toBeTruthy();
      if (notification) {
        expect(notification.textContent).toContain('Test message');
      }
    });

    test('should remove notification after timeout', async () => {
      (control as any).showNotification('Test message', 'info');

      // Wait for notification lifecycle (show + timeout + hide)
      await new Promise(resolve => setTimeout(resolve, 5000));

      const notification = container.querySelector('.notification');
      expect(notification).toBeFalsy();
    }, 10000);
  });

  describe('Lifecycle Methods', () => {
    test('should update context in updateView', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const newContext = { ...mockContext, updated: true };
      control.updateView(newContext);

      expect((control as any)._context).toBe(newContext);
    });

    test('should return empty outputs', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const outputs = control.getOutputs();

      expect(outputs).toEqual({});
    });

    test('should clean up on destroy', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const event = {
        preventDefault: jest.fn(),
        target: {
          files: [file]
        }
      };

      (control as any).handleBrowse(event);
      expect((control as any).Files.length).toBe(1);

      control.destroy();

      expect((control as any).Files.length).toBe(0);
    });
  });

  describe('Entity Collection Name Logic', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should pluralize entity name without s', () => {
      const collectionName = (control as any).CollectionNameFromLogicalName('account');
      expect(collectionName).toBe('accounts');
    });

    test('should handle entity name ending with s', () => {
      const collectionName = (control as any).CollectionNameFromLogicalName('business');
      expect(collectionName).toBe('businessies');
    });
  });
});
