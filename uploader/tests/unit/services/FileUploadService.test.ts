/**
 * Unit tests for FileUploadService
 */

import { FileUploadService } from '../../../uploader2/services/FileUploadService';
import { WebAPIService } from '../../../uploader2/services/WebAPIService';
import { FileNode, UploadStatus, EntityReference } from '../../../uploader2/types';

// Use real timers for FileReader tests
jest.useRealTimers();

describe('FileUploadService', () => {
  let service: FileUploadService;
  let mockWebAPIService: jest.Mocked<WebAPIService>;
  let mockUpdateFileStatus: jest.Mock;

  beforeEach(() => {
    mockWebAPIService = {
      createAnnotation: jest.fn()
    } as any;

    mockUpdateFileStatus = jest.fn();
    service = new FileUploadService(mockWebAPIService, mockUpdateFileStatus);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadFile', () => {
    test('should upload single file successfully', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileNode: FileNode = {
        id: 'file-1',
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const entityRef = new EntityReference('account', '123-456');
      mockWebAPIService.createAnnotation.mockResolvedValue(undefined);

      await service.uploadFile(fileNode, entityRef);

      expect(mockWebAPIService.createAnnotation).toHaveBeenCalledTimes(1);
      expect(mockWebAPIService.createAnnotation).toHaveBeenCalledWith(
        expect.objectContaining({
          fileName: 'test.txt',
          mimeType: 'text/plain'
        }),
        entityRef
      );
    });

    test('should handle upload failure', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileNode: FileNode = {
        id: 'file-1',
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const entityRef = new EntityReference('account', '123-456');
      mockWebAPIService.createAnnotation.mockRejectedValue(new Error('Upload failed'));

      await expect(service.uploadFile(fileNode, entityRef)).rejects.toThrow('Upload failed');
    });
  });

  describe('uploadFiles', () => {
    test('should upload multiple files successfully', async () => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' })
      ];
      const fileNodes: FileNode[] = files.map((file, index) => ({
        id: `file-${index + 1}`,
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      }));

      const entityRef = new EntityReference('account', '123-456');
      mockWebAPIService.createAnnotation.mockResolvedValue(undefined);

      const result = await service.uploadFiles(fileNodes, entityRef);

      expect(result.successCount).toBe(2);
      expect(result.failCount).toBe(0);
      expect(mockWebAPIService.createAnnotation).toHaveBeenCalledTimes(2);
    });

    test('should handle upload failures', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileNode: FileNode = {
        id: 'file-1',
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const entityRef = new EntityReference('account', '123-456');
      mockWebAPIService.createAnnotation.mockRejectedValue(new Error('Upload failed'));

      const result = await service.uploadFiles([fileNode], entityRef);

      expect(result.successCount).toBe(0);
      expect(result.failCount).toBe(1);
    });

    test('should track status updates', async () => {
      const file = new File(['content'], 'test.txt', { type: 'text/plain' });
      const fileNode: FileNode = {
        id: 'file-1',
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const entityRef = new EntityReference('account', '123-456');
      mockWebAPIService.createAnnotation.mockResolvedValue(undefined);

      await service.uploadFiles([fileNode], entityRef);

      // Should have status updates for uploading (with progress 0) and completed (with progress 100)
      expect(mockUpdateFileStatus).toHaveBeenCalledWith(
        'file-1',
        UploadStatus.UPLOADING,
        0,
        undefined
      );
      expect(mockUpdateFileStatus).toHaveBeenCalledWith(
        'file-1',
        UploadStatus.COMPLETED,
        100,
        undefined
      );
    });

    test('should handle partial upload success', async () => {
      const files = [
        new File(['content1'], 'test1.txt', { type: 'text/plain' }),
        new File(['content2'], 'test2.txt', { type: 'text/plain' })
      ];
      const fileNodes: FileNode[] = files.map((file, index) => ({
        id: `file-${index + 1}`,
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      }));

      const entityRef = new EntityReference('account', '123-456');

      // First file succeeds, second file fails
      mockWebAPIService.createAnnotation
        .mockResolvedValueOnce(undefined)
        .mockRejectedValueOnce(new Error('Upload failed'));

      const result = await service.uploadFiles(fileNodes, entityRef);

      expect(result.successCount).toBe(1);
      expect(result.failCount).toBe(1);
    });
  });
});
