import { IInputs, IOutputs } from "./generated/ManifestTypes";

// Enums for better type safety
enum UploadStatus {
  PENDING = 'pending',
  UPLOADING = 'uploading',
  COMPLETED = 'completed',
  FAILED = 'failed'
}

class EntityReference {
  constructor(public typeName: string, public id: string) {}
}

class AttachedFile implements ComponentFramework.FileObject {
  constructor(
    public annotationId: string,
    public fileName: string,
    public mimeType: string,
    public fileContent: string,
    public fileSize: number
  ) {}
}

interface FileNode {
  id: string;
  file: File;
  status: UploadStatus;
  progress: number;
  error?: string;
  element?: HTMLLIElement;
}

export class uploader
  implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private Files: FileNode[] = [];
  private entityReference: EntityReference;
  private _context: ComponentFramework.Context<IInputs>;
  private _notificationContainer: HTMLDivElement | null = null;
  private _fileCounter: number = 0;

  constructor() {}

  public init(
    context: ComponentFramework.Context<IInputs>,
    _notifyOutputChanged: () => void,
    _state: ComponentFramework.Dictionary,
    container: HTMLDivElement
  ) {
    this.Files = [];
    this._context = context;
    this.entityReference = new EntityReference(
      (<any>context).page.entityTypeName,
      (<any>context).page.entityId
    );
    const UploadForm = this.CreateFormUploadDiv();
    container.appendChild(UploadForm);
  }

  private CreateFormUploadDiv = (): HTMLDivElement => {
    const UploadForm = document.createElement("div");

    // Create notification container for toast messages
    this._notificationContainer = document.createElement("div");
    this._notificationContainer.id = "notification-container";
    this._notificationContainer.className = "notification-container";
    this._notificationContainer.setAttribute("role", "alert");
    this._notificationContainer.setAttribute("aria-live", "polite");
    UploadForm.appendChild(this._notificationContainer);

    const UploadLabel = document.createElement("label");
    UploadLabel.htmlFor = "file-upload";
    UploadLabel.id = "lbl-file-upload";
    UploadLabel.innerText = "Choose Files to Upload";
    UploadLabel.setAttribute("role", "button");
    UploadLabel.setAttribute("aria-label", "Choose files to upload");
    UploadLabel.setAttribute("tabindex", "0");

    // Add keyboard support for label
    UploadLabel.addEventListener("keydown", (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.$id("file-upload")?.click();
      }
    });

    const UploadInput = document.createElement("input");
    UploadInput.id = "file-upload";
    UploadInput.type = "file";
    UploadInput.multiple = true;
    UploadInput.setAttribute("aria-label", "File upload input");
    UploadInput.addEventListener("change", this.handleBrowse);

    const DragDiv = document.createElement("div");
    DragDiv.id = "watermarkdiv";
    DragDiv.className = "watermarkdiv";
    DragDiv.innerHTML = `
      <div class="watermark-content">
        <svg class="upload-icon" viewBox="0 0 24 24" width="48" height="48">
          <path fill="currentColor" d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
        </svg>
        <p>or drop files here...</p>
      </div>
    `;

    const catchedfileslist = document.createElement("ol");
    catchedfileslist.id = "catchedfileslist";
    catchedfileslist.setAttribute("aria-label", "Selected files list");

    let fileCatcher = this.createDiv("files-catcher", "files", [
      catchedfileslist,
    ]);

    const filesHolder = this.createDiv("file-holder", "", [
      DragDiv,
      fileCatcher,
    ]);

    const UploadButton = document.createElement("button");
    UploadButton.innerText = "Upload";
    UploadButton.className = "buttons upload-button";
    UploadButton.setAttribute("aria-label", "Upload selected files");
    UploadButton.addEventListener("click", this.handleUpload);

    const ClearButton = document.createElement("button");
    ClearButton.innerText = "Reset";
    ClearButton.className = "buttons reset-button";
    ClearButton.setAttribute("aria-label", "Clear all selected files");
    ClearButton.addEventListener("click", this.handleReset);

    const leftDiv = this.createDiv("left-container", "left-container", [
      UploadLabel,
      UploadInput,
      UploadButton,
      ClearButton,
    ]);

    const rightDiv = this.createDiv("right-container", "right-container", [
      filesHolder,
    ]);
    rightDiv.addEventListener("dragover", this.FileDragHover);
    rightDiv.addEventListener("dragleave", this.FileDragLeave);
    rightDiv.addEventListener("drop", this.handleBrowse);
    rightDiv.setAttribute("aria-label", "Drag and drop zone");

    const mainContainer = this.createDiv("main-container", "main-container", [
      leftDiv,
      rightDiv,
    ]);
    UploadForm.appendChild(mainContainer);

    return UploadForm;
  };

  private createDiv(
    divid: string,
    classname = "",
    childElements?: HTMLElement[]
  ): HTMLDivElement {
    const div: HTMLDivElement = document.createElement("div");
    div.id = divid;
    if (classname) {
      div.className = classname;
    }
    if (childElements && childElements.length > 0) {
      childElements.forEach((child) => {
        div.appendChild(child);
      });
    }
    return div;
  }

  private handleBrowse = (e: Event | DragEvent): void => {
    e.preventDefault();
    const files = (e as DragEvent).dataTransfer?.files || (e.target as HTMLInputElement).files;

    // Remove drag-over class
    const rightContainer = this.$id("right-container");
    if (rightContainer) {
      rightContainer.classList.remove("drag-over");
    }

    if (files && files.length > 0) {
      this.addFiles(files);
    }
  };

  private addFiles(files: FileList): void {
    const counter = this.Files.length;
    if (counter > 0 || files.length > 0) {
      const filesDiv = this.$id("watermarkdiv") as HTMLDivElement;
      if (filesDiv) {
        filesDiv.style.display = "none";
      }
    }

    const fileList = this.$id("catchedfileslist") as HTMLOListElement;
    if (!fileList) return;

    for (let i = 0; i < files.length; i++) {
      this._fileCounter++;
      const file = files[i];

      let fileNode: FileNode = {
        id: "file-" + this._fileCounter,
        file: file,
        status: UploadStatus.PENDING,
        progress: 0
      };

      const fileElement = this.createFileElement(fileNode);
      fileNode.element = fileElement;
      fileList.appendChild(fileElement);

      this.Files.push(fileNode);
    }

    this.showNotification(`${files.length} file(s) added`, 'success');
  }

  private createFileElement(fileNode: FileNode): HTMLLIElement {
    const li = document.createElement("li");
    li.className = "fileNode";
    li.id = fileNode.id;
    li.setAttribute("role", "listitem");
    li.setAttribute("aria-label", `${fileNode.file.name}, ${this.formatFileSize(fileNode.file.size)}`);

    const fileInfo = document.createElement("div");
    fileInfo.className = "file-info";

    const fileName = document.createElement("span");
    fileName.className = "file-name";
    fileName.textContent = fileNode.file.name;
    fileName.title = fileNode.file.name;

    const fileSize = document.createElement("span");
    fileSize.className = "file-size";
    fileSize.textContent = this.formatFileSize(fileNode.file.size);

    const fileStatus = document.createElement("div");
    fileStatus.className = "file-status-container";

    const progressBar = document.createElement("div");
    progressBar.className = "progress-bar";
    progressBar.innerHTML = `
      <div class="progress-fill" style="width: 0%"></div>
    `;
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
    removeButton.addEventListener("click", () => this.removeFile(fileNode.id));

    fileInfo.appendChild(fileName);
    fileInfo.appendChild(fileSize);

    li.appendChild(fileInfo);
    li.appendChild(fileStatus);
    li.appendChild(removeButton);

    return li;
  }

  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  private removeFile(fileId: string): void {
    const index = this.Files.findIndex(f => f.id === fileId);
    if (index === -1) return;

    const fileNode = this.Files[index];

    // Don't allow removal if upload is in progress
    if (fileNode.status === UploadStatus.UPLOADING) {
      this.showNotification('Cannot remove file while uploading', 'error');
      return;
    }

    // Remove from DOM
    if (fileNode.element && fileNode.element.parentNode) {
      fileNode.element.parentNode.removeChild(fileNode.element);
    }

    // Remove from array
    this.Files.splice(index, 1);

    // Show watermark if no files
    if (this.Files.length === 0) {
      const watermark = this.$id("watermarkdiv");
      if (watermark) {
        watermark.style.display = "block";
      }
    }

    this.showNotification('File removed', 'info');
  }

  private updateFileStatus(fileId: string, status: UploadStatus, progress: number = 0, error?: string): void {
    const fileNode = this.Files.find(f => f.id === fileId);
    if (!fileNode || !fileNode.element) return;

    fileNode.status = status;
    fileNode.progress = progress;
    fileNode.error = error;

    const element = fileNode.element;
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
          statusIcon.innerHTML = `
            <div class="spinner"></div>
          `;
          statusIcon.setAttribute("aria-label", `Uploading: ${progress}%`);
          break;
        default:
          statusIcon.innerHTML = '';
      }
    }
  }

  private handleUpload = async (e: MouseEvent): Promise<void> => {
    e.preventDefault();

    const pendingFiles = this.Files.filter(f => f.status === UploadStatus.PENDING || f.status === UploadStatus.FAILED);

    if (pendingFiles.length === 0) {
      this.showNotification('No files to upload', 'warning');
      return;
    }

    let successCount = 0;
    let failCount = 0;

    for (const fileNode of pendingFiles) {
      try {
        this.updateFileStatus(fileNode.id, UploadStatus.UPLOADING, 0);

        // Simulate progress (since Web API doesn't provide real progress)
        this.simulateProgress(fileNode.id);

        await this.uploadFile(fileNode);

        this.updateFileStatus(fileNode.id, UploadStatus.COMPLETED, 100);
        successCount++;
      } catch (error: unknown) {
        const errorMessage = this.parseError(error);
        this.updateFileStatus(fileNode.id, UploadStatus.FAILED, 0, errorMessage);
        failCount++;
      }
    }

    // Show summary notification
    if (successCount > 0 && failCount === 0) {
      this.showNotification(`Successfully uploaded ${successCount} file(s)`, 'success');
    } else if (successCount > 0 && failCount > 0) {
      this.showNotification(`Uploaded ${successCount} file(s), ${failCount} failed`, 'warning');
    } else {
      this.showNotification(`Failed to upload ${failCount} file(s)`, 'error');
    }
  };

  private simulateProgress(fileId: string): void {
    const intervals = [20, 40, 60, 80];
    let index = 0;

    const intervalId = setInterval(() => {
      if (index < intervals.length) {
        const fileNode = this.Files.find(f => f.id === fileId);
        if (fileNode && fileNode.status === UploadStatus.UPLOADING) {
          this.updateFileStatus(fileId, UploadStatus.UPLOADING, intervals[index]);
          index++;
        } else {
          clearInterval(intervalId);
        }
      } else {
        clearInterval(intervalId);
      }
    }, 200);
  }

  private uploadFile(fileNode: FileNode): Promise<void> {
    return new Promise((resolve, reject) => {
      this.toBase64String(fileNode.file, (file: File, text: string) => {
        const type = file.type;
        let notesEntity = new AttachedFile(
          "",
          file.name,
          type,
          text,
          file.size
        );
        this.addAttachments(notesEntity, resolve, reject);
      });
    });
  }

  private parseError(error: unknown): string {
    if (typeof error === 'string') return error;

    if (error instanceof Error) {
      // Parse common D365 errors
      if (error.message.includes('Maximum file size')) {
        return 'File size exceeds limit';
      }
      if (error.message.includes('permission') || error.message.includes('privilege')) {
        return 'Permission denied';
      }
      if (error.message.includes('network') || error.message.includes('timeout')) {
        return 'Network error';
      }
      return error.message;
    }

    if (error && typeof error === 'object' && 'message' in error) {
      return String(error.message);
    }

    return 'Upload failed';
  }

  private clearAttachments = (): void => {
    const fileList = this.$id("catchedfileslist") as HTMLOListElement;
    if (fileList) {
      // Use modern approach to clear all children
      fileList.innerHTML = '';
    }
    this.Files = [];
    const watermark = this.$id("watermarkdiv");
    if (watermark) {
      watermark.style.display = "block";
    }
  };

  private addAttachments = (file: AttachedFile, resolve: () => void, reject: (error: unknown) => void): void => {
    // Remove base64 prefix (data:mime/type;base64,)
    const base64Data = file.fileContent.substring(
      file.fileContent.indexOf(",") + 1
    );

    const notesEntity: Record<string, string> = {
      documentbody: base64Data,
      filename: file.fileName,
      filesize: file.fileSize.toString(),
      mimetype: file.mimeType,
      subject: file.fileName,
      objecttypecode: this.entityReference.typeName,
      [`objectid_${this.entityReference.typeName}@odata.bind`]:
        `/${this.CollectionNameFromLogicalName(this.entityReference.typeName)}(${this.entityReference.id})`
    };

    this._context.webAPI.createRecord("annotation", notesEntity).then(
      () => {
        console.log(`Successfully uploaded: ${file.fileName}`);
        resolve();
      },
      (errorResponse: unknown) => {
        console.error(`Failed to upload ${file.fileName}:`, errorResponse);
        reject(errorResponse);
      }
    );
  };

  private CollectionNameFromLogicalName = (entityLogicalName: string): string => {
    // Handle special pluralization cases for Dynamics 365 entities
    const specialCases: Record<string, string> = {
      'activity': 'activities',
      'opportunity': 'opportunities',
      'territory': 'territories'
    };

    // Check for special cases first
    if (specialCases[entityLogicalName.toLowerCase()]) {
      return specialCases[entityLogicalName.toLowerCase()];
    }

    // Standard pluralization rules
    const lastChar = entityLogicalName[entityLogicalName.length - 1];
    const lastTwoChars = entityLogicalName.slice(-2);

    if (lastChar === 's' || lastChar === 'x' || lastChar === 'z' || lastTwoChars === 'ch' || lastTwoChars === 'sh') {
      return `${entityLogicalName}es`;
    } else if (lastChar === 'y' && !['a', 'e', 'i', 'o', 'u'].includes(entityLogicalName[entityLogicalName.length - 2])) {
      return `${entityLogicalName.slice(0, -1)}ies`;
    } else {
      return `${entityLogicalName}s`;
    }
  };

  private toBase64String = (
    file: File,
    successFn: (file: File, body: string) => void
  ): void => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => successFn(file, reader.result as string);
  };

  private $id = (id: string): HTMLElement | null => {
    return document.getElementById(id);
  };

  private handleReset = (e: MouseEvent): void => {
    e.preventDefault();

    const uploadingFiles = this.Files.filter(f => f.status === UploadStatus.UPLOADING);
    if (uploadingFiles.length > 0) {
      this.showNotification('Cannot reset while files are uploading', 'warning');
      return;
    }

    this.clearAttachments();
    this.showNotification('All files cleared', 'info');
  };

  private FileDragHover = (e: DragEvent): void => {
    e.stopPropagation();
    e.preventDefault();

    const rightContainer = this.$id("right-container");
    if (rightContainer && e.type === "dragover") {
      rightContainer.classList.add("drag-over");
    }
  };

  private FileDragLeave = (e: DragEvent): void => {
    e.stopPropagation();
    e.preventDefault();

    const rightContainer = this.$id("right-container");
    if (rightContainer) {
      rightContainer.classList.remove("drag-over");
    }
  };

  private showNotification(message: string, type: 'success' | 'error' | 'warning' | 'info'): void {
    if (!this._notificationContainer) return;

    const notification = document.createElement("div");
    notification.className = `notification notification-${type}`;
    notification.setAttribute("role", "alert");

    const icon = this.getNotificationIcon(type);
    const text = document.createElement("span");
    text.textContent = message;

    notification.innerHTML = icon;
    notification.appendChild(text);

    this._notificationContainer.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.classList.add("notification-show");
    }, 10);

    // Remove after 4 seconds
    setTimeout(() => {
      notification.classList.remove("notification-show");
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, 4000);
  }

  private getNotificationIcon(type: string): string {
    switch (type) {
      case 'success':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>`;
      case 'error':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`;
      case 'warning':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>`;
      case 'info':
        return `<svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>`;
      default:
        return '';
    }
  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    // Update context if needed
    this._context = context;
  }

  public getOutputs(): IOutputs {
    return {};
  }

  public destroy(): void {
    // Cleanup if needed
    this.Files = [];
  }
}
