/**
 * FileListManager component for managing the file list UI
 */
import { FileNode, UploadStatus } from '../../types';
import { FileItem } from './FileItem';

export class FileListManager {
  private files: FileNode[] = [];
  private fileCounter: number = 0;
  private listElement: HTMLOListElement | null = null;
  private watermarkElement: HTMLElement | null = null;
  private onNotify?: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void;

  constructor(onNotify?: (message: string, type: 'success' | 'error' | 'warning' | 'info') => void) {
    this.onNotify = onNotify;
  }

  /**
   * Initialize the file list
   */
  init(listElement: HTMLOListElement, watermarkElement: HTMLElement): void {
    this.listElement = listElement;
    this.watermarkElement = watermarkElement;
  }

  /**
   * Add files to the list
   */
  addFiles(files: FileList): void {
    if (!this.listElement) return;

    const counter = this.files.length;
    if (counter > 0 || files.length > 0) {
      this.hideWatermark();
    }

    for (let i = 0; i < files.length; i++) {
      this.fileCounter++;
      const file = files[i];

      const fileNode: FileNode = {
        id: "file-" + this.fileCounter,
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const fileElement = FileItem.create(fileNode, this.removeFile.bind(this));
      fileNode.element = fileElement;
      this.listElement.appendChild(fileElement);

      this.files.push(fileNode);
    }

    this.notify(`${files.length} file(s) added`, 'success');
  }

  /**
   * Remove a file from the list
   */
  private removeFile(fileId: string): void {
    const index = this.files.findIndex(f => f.id === fileId);
    if (index === -1) return;

    const fileNode = this.files[index];

    // Don't allow removal if upload is in progress
    if (fileNode.status === UploadStatus.UPLOADING) {
      this.notify('Cannot remove file while uploading', 'error');
      return;
    }

    // Remove from DOM
    if (fileNode.element && fileNode.element.parentNode) {
      fileNode.element.parentNode.removeChild(fileNode.element);
    }

    // Remove from array
    this.files.splice(index, 1);

    // Show watermark if no files
    if (this.files.length === 0) {
      this.showWatermark();
    }

    this.notify('File removed', 'info');
  }

  /**
   * Update file status
   */
  updateFileStatus(fileId: string, status: UploadStatus, progress: number = 0, error?: string): void {
    const fileNode = this.files.find(f => f.id === fileId);
    if (!fileNode || !fileNode.element) return;

    fileNode.status = status;
    fileNode.progress = progress;
    fileNode.error = error;

    FileItem.updateStatus(fileNode.element, status, progress, error);
  }

  /**
   * Clear all files
   */
  clearAll(): void {
    if (!this.listElement) return;

    this.listElement.innerHTML = '';
    this.files = [];
    this.showWatermark();
  }

  /**
   * Get all files
   */
  getAllFiles(): FileNode[] {
    return this.files;
  }

  /**
   * Get files by status
   */
  getFilesByStatus(status: UploadStatus): FileNode[] {
    return this.files.filter(f => f.status === status);
  }

  /**
   * Check if any files are uploading
   */
  hasUploadingFiles(): boolean {
    return this.files.some(f => f.status === UploadStatus.UPLOADING);
  }

  /**
   * Show watermark
   */
  private showWatermark(): void {
    if (this.watermarkElement) {
      this.watermarkElement.style.display = "block";
    }
  }

  /**
   * Hide watermark
   */
  private hideWatermark(): void {
    if (this.watermarkElement) {
      this.watermarkElement.style.display = "none";
    }
  }

  /**
   * Notify user
   */
  private notify(message: string, type: 'success' | 'error' | 'warning' | 'info'): void {
    if (this.onNotify) {
      this.onNotify(message, type);
    }
  }
}
