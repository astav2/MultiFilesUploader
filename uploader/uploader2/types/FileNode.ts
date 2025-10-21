import { UploadStatus } from './UploadStatus';

/**
 * Represents a file in the upload queue with its metadata and status
 */
export interface FileNode {
  id: string;
  file: File;
  status: UploadStatus;
  progress: number;
  error?: string;
  element?: HTMLLIElement;
}
