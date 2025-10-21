/**
 * Service for handling file upload operations
 */
import { FileNode, AttachedFile, UploadStatus, EntityReference } from '../types';
import { toBase64String, parseError } from '../utils';
import { WebAPIService } from './WebAPIService';

export class FileUploadService {
  private webAPIService: WebAPIService;
  private onStatusUpdate?: (fileId: string, status: UploadStatus, progress: number, error?: string) => void;

  constructor(
    webAPIService: WebAPIService,
    onStatusUpdate?: (fileId: string, status: UploadStatus, progress: number, error?: string) => void
  ) {
    this.webAPIService = webAPIService;
    this.onStatusUpdate = onStatusUpdate;
  }

  /**
   * Upload a single file
   */
  async uploadFile(fileNode: FileNode, entityReference: EntityReference): Promise<void> {
    return new Promise((resolve, reject) => {
      toBase64String(fileNode.file, (file: File, text: string) => {
        const type = file.type;
        const attachedFile = new AttachedFile(
          "",
          file.name,
          type,
          text,
          file.size
        );

        this.webAPIService.createAnnotation(attachedFile, entityReference)
          .then(() => resolve())
          .catch((error) => reject(error));
      });
    });
  }

  /**
   * Upload multiple files with progress tracking
   */
  async uploadFiles(
    fileNodes: FileNode[],
    entityReference: EntityReference
  ): Promise<{ successCount: number; failCount: number }> {
    let successCount = 0;
    let failCount = 0;

    for (const fileNode of fileNodes) {
      try {
        this.updateStatus(fileNode.id, UploadStatus.UPLOADING, 0);

        // Simulate progress
        this.simulateProgress(fileNode.id);

        await this.uploadFile(fileNode, entityReference);

        this.updateStatus(fileNode.id, UploadStatus.COMPLETED, 100);
        successCount++;
      } catch (error: unknown) {
        const errorMessage = parseError(error);
        this.updateStatus(fileNode.id, UploadStatus.FAILED, 0, errorMessage);
        failCount++;
      }
    }

    return { successCount, failCount };
  }

  /**
   * Simulate upload progress (since Web API doesn't provide real progress)
   */
  private simulateProgress(fileId: string): void {
    const intervals = [20, 40, 60, 80];
    let index = 0;

    const intervalId = setInterval(() => {
      if (index < intervals.length) {
        this.updateStatus(fileId, UploadStatus.UPLOADING, intervals[index]);
        index++;
      } else {
        clearInterval(intervalId);
      }
    }, 200);
  }

  /**
   * Update file status
   */
  private updateStatus(fileId: string, status: UploadStatus, progress: number, error?: string): void {
    if (this.onStatusUpdate) {
      this.onStatusUpdate(fileId, status, progress, error);
    }
  }
}
