/**
 * Integration tests for the Multi-File Uploader PCF control
 */

import { uploader } from '../../uploader2/index';
import { IInputs } from '../../uploader2/generated/ManifestTypes';

describe('Multi-File Uploader Integration Tests', () => {
  let control: uploader;
  let mockContext: any;
  let container: HTMLDivElement;
  let notifyOutputChanged: jest.Mock;

  beforeEach(() => {
    control = new uploader();
    container = document.createElement('div');
    document.body.appendChild(container);
    notifyOutputChanged = jest.fn();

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

  describe('Control Initialization', () => {
    test('should initialize without errors', () => {
      expect(() => {
        control.init(mockContext, notifyOutputChanged, {}, container);
      }).not.toThrow();
    });

    test('should create main UI structure', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const mainContainer = container.querySelector('.main-container');
      const leftContainer = container.querySelector('.left-container');
      const rightContainer = container.querySelector('.right-container');

      expect(mainContainer).toBeTruthy();
      expect(leftContainer).toBeTruthy();
      expect(rightContainer).toBeTruthy();
    });

    test('should create control buttons', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const uploadBtn = container.querySelector('.upload-button');
      const resetBtn = container.querySelector('.reset-button');
      const fileInput = container.querySelector('#file-upload');

      expect(uploadBtn).toBeTruthy();
      expect(resetBtn).toBeTruthy();
      expect(fileInput).toBeTruthy();
      expect((fileInput as HTMLInputElement)?.multiple).toBe(true);
    });

    test('should create notification container', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const notificationContainer = container.querySelector('#notification-container');
      expect(notificationContainer).toBeTruthy();
      expect(notificationContainer?.getAttribute('role')).toBe('alert');
    });

    test('should create watermark', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const watermark = container.querySelector('#watermarkdiv');
      expect(watermark).toBeTruthy();
    });
  });

  describe('File Selection', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should add file to list when selected', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileList = container.querySelector('#catchedfileslist');

      const event = new Event('change');
      Object.defineProperty(event, 'target', {
        value: { files: [file] },
        writable: false
      });

      const fileInput = container.querySelector('#file-upload') as HTMLInputElement;
      fileInput.dispatchEvent(event);

      expect(fileList?.children.length).toBe(1);
    });

    test('should hide watermark when files are added', () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const watermark = container.querySelector('#watermarkdiv') as HTMLElement;

      const event = new Event('change');
      Object.defineProperty(event, 'target', {
        value: { files: [file] },
        writable: false
      });

      const fileInput = container.querySelector('#file-upload') as HTMLInputElement;
      fileInput.dispatchEvent(event);

      expect(watermark.style.display).toBe('none');
    });
  });

  describe('Lifecycle Methods', () => {
    test('should update view without errors', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      expect(() => {
        control.updateView(mockContext);
      }).not.toThrow();
    });

    test('should return empty outputs', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);
      const outputs = control.getOutputs();

      expect(outputs).toEqual({});
    });

    test('should clean up on destroy', () => {
      control.init(mockContext, notifyOutputChanged, {}, container);

      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const event = new Event('change');
      Object.defineProperty(event, 'target', {
        value: { files: [file] },
        writable: false
      });

      const fileInput = container.querySelector('#file-upload') as HTMLInputElement;
      fileInput.dispatchEvent(event);

      control.destroy();

      const fileList = container.querySelector('#catchedfileslist');
      expect(fileList?.children.length).toBe(0);
    });
  });

  describe('Accessibility', () => {
    beforeEach(() => {
      control.init(mockContext, notifyOutputChanged, {}, container);
    });

    test('should have proper ARIA labels on buttons', () => {
      const uploadBtn = container.querySelector('.upload-button');
      const resetBtn = container.querySelector('.reset-button');

      expect(uploadBtn?.getAttribute('aria-label')).toBe('Upload selected files');
      expect(resetBtn?.getAttribute('aria-label')).toBe('Clear all selected files');
    });

    test('should have proper role attributes', () => {
      const notificationContainer = container.querySelector('#notification-container');
      expect(notificationContainer?.getAttribute('role')).toBe('alert');
    });
  });
});
