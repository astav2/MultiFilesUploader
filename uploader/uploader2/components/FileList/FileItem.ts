/**
 * FileItem component for displaying individual file in the list
 */
import { FileNode, UploadStatus } from '../../types';
import { formatFileSize } from '../../utils';

export class FileItem {
  /**
   * Create a file list item element
   */
  static create(fileNode: FileNode, onRemove: (fileId: string) => void): HTMLLIElement {
    const li = document.createElement("li");
    li.className = "fileNode";
    li.id = fileNode.id;
    li.setAttribute("role", "listitem");
    li.setAttribute("aria-label", `${fileNode.file.name}, ${formatFileSize(fileNode.file.size)}`);

    const fileInfo = document.createElement("div");
    fileInfo.className = "file-info";

    const fileName = document.createElement("span");
    fileName.className = "file-name";
    fileName.textContent = fileNode.file.name;
    fileName.title = fileNode.file.name;

    const fileSize = document.createElement("span");
    fileSize.className = "file-size";
    fileSize.textContent = formatFileSize(fileNode.file.size);

    const fileStatus = document.createElement("div");
    fileStatus.className = "file-status-container";

    const progressBar = document.createElement("div");
    progressBar.className = "progress-bar";
    progressBar.innerHTML = `<div class="progress-fill" style="width: 0%"></div>`;
    progressBar.style.display = "none";

    const statusIcon = document.createElement("span");
    statusIcon.className = "status-icon";
    statusIcon.setAttribute("aria-label", "File status");

    fileStatus.appendChild(progressBar);
    fileStatus.appendChild(statusIcon);

    const removeButton = document.createElement("button");
    removeButton.className = "remove-file-btn";
    removeButton.innerHTML = `
      <svg viewBox="0 0 24 24" width="16" height="16">
        <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
      </svg>
    `;
    removeButton.setAttribute("aria-label", `Remove ${fileNode.file.name}`);
    removeButton.title = "Remove file";
    removeButton.addEventListener("click", () => onRemove(fileNode.id));

    fileInfo.appendChild(fileName);
    fileInfo.appendChild(fileSize);

    li.appendChild(fileInfo);
    li.appendChild(fileStatus);
    li.appendChild(removeButton);

    return li;
  }

  /**
   * Update file status display
   */
  static updateStatus(
    element: HTMLLIElement,
    status: UploadStatus,
    progress: number = 0,
    error?: string
  ): void {
    const progressBar = element.querySelector('.progress-bar') as HTMLDivElement;
    const progressFill = element.querySelector('.progress-fill') as HTMLDivElement;
    const statusIcon = element.querySelector('.status-icon') as HTMLSpanElement;

    // Update element class
    element.className = `fileNode file-${status}`;

    // Update progress bar
    if (status === UploadStatus.UPLOADING) {
      if (progressBar) progressBar.style.display = "block";
      if (progressFill) progressFill.style.width = `${progress}%`;
    } else {
      if (progressBar) progressBar.style.display = "none";
    }

    // Update status icon
    if (statusIcon) {
      switch (status) {
        case UploadStatus.COMPLETED:
          statusIcon.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="#107c10" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
            </svg>
          `;
          statusIcon.setAttribute("aria-label", "Upload completed");
          break;
        case UploadStatus.FAILED:
          statusIcon.innerHTML = `
            <svg viewBox="0 0 24 24" width="20" height="20">
              <path fill="#d13438" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
            </svg>
          `;
          statusIcon.setAttribute("aria-label", `Upload failed: ${error || 'Unknown error'}`);
          statusIcon.title = error || 'Upload failed';
          break;
        case UploadStatus.UPLOADING:
          statusIcon.innerHTML = `<div class="spinner"></div>`;
          statusIcon.setAttribute("aria-label", `Uploading: ${progress}%`);
          break;
        default:
          statusIcon.innerHTML = '';
      }
    }
  }
}
