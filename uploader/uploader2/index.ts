/**
 * Multi-File Uploader PCF Control
 * Main entry point that orchestrates all components and services
 */
import { IInputs, IOutputs } from "./generated/ManifestTypes";
import { EntityReference, UploadStatus } from './types';
import { NotificationManager, FileListManager, DropZoneManager } from './components';
import { WebAPIService, FileUploadService } from './services';
import { getElementById } from './utils';

export class uploader implements ComponentFramework.StandardControl<IInputs, IOutputs> {
  private entityReference: EntityReference;

  // Component managers
  private notificationManager: NotificationManager;
  private fileListManager: FileListManager;
  private dropZoneManager: DropZoneManager;

  // Services
  private webAPIService: WebAPIService;
  private fileUploadService: FileUploadService;

  constructor() {
    this.notificationManager = new NotificationManager();
    this.fileListManager = new FileListManager(
      (message, type) => this.notificationManager.show(message, type)
    );
    this.dropZoneManager = new DropZoneManager();
  }

  public init(
    context: ComponentFramework.Context<IInputs>,
    _notifyOutputChanged: () => void,
    _state: ComponentFramework.Dictionary,
    container: HTMLDivElement
  ): void {
    this.entityReference = new EntityReference(
      (<any>context).page.entityTypeName,
      (<any>context).page.entityId
    );

    // Initialize services
    this.webAPIService = new WebAPIService(context);
    this.fileUploadService = new FileUploadService(
      this.webAPIService,
      (fileId, status, progress, error) => {
        this.fileListManager.updateFileStatus(fileId, status, progress, error);
      }
    );

    // Create and append UI
    const uploadForm = this.createUploadForm();
    container.appendChild(uploadForm);

    // Initialize managers
    this.notificationManager.init(uploadForm);
    const fileList = getElementById("catchedfileslist") as HTMLOListElement;
    const watermark = getElementById("watermarkdiv") as HTMLElement;
    this.fileListManager.init(fileList, watermark);

    const rightContainer = getElementById("right-container") as HTMLElement;
    this.dropZoneManager.init(rightContainer, this.handleFilesDrop.bind(this));
  }

  /**
   * Create the main upload form UI
   */
  private createUploadForm(): HTMLDivElement {
    const uploadForm = document.createElement("div");

    // File input label (acts as button)
    const uploadLabel = document.createElement("label");
    uploadLabel.htmlFor = "file-upload";
    uploadLabel.id = "lbl-file-upload";
    uploadLabel.innerText = "Choose Files to Upload";
    uploadLabel.setAttribute("role", "button");
    uploadLabel.setAttribute("aria-label", "Choose files to upload");
    uploadLabel.setAttribute("tabindex", "0");
    uploadLabel.addEventListener("keydown", this.handleLabelKeydown.bind(this));

    // File input (hidden)
    const uploadInput = document.createElement("input");
    uploadInput.id = "file-upload";
    uploadInput.type = "file";
    uploadInput.multiple = true;
    uploadInput.setAttribute("aria-label", "File upload input");
    uploadInput.addEventListener("change", this.handleBrowse.bind(this));

    // Drop zone watermark
    const dragDiv = document.createElement("div");
    dragDiv.id = "watermarkdiv";
    dragDiv.className = "watermarkdiv";
    dragDiv.innerHTML = `
      <div class="watermark-content">
        <svg class="upload-icon" viewBox="0 0 24 24" width="48" height="48">
          <path fill="currentColor" d="M9 16h6v-6h4l-7-7-7 7h4zm-4 2h14v2H5z"/>
        </svg>
        <p>or drop files here...</p>
      </div>
    `;

    // File list
    const fileList = document.createElement("ol");
    fileList.id = "catchedfileslist";
    fileList.setAttribute("aria-label", "Selected files list");

    const fileCatcher = this.createDiv("files-catcher", "files", [fileList]);
    const filesHolder = this.createDiv("file-holder", "", [dragDiv, fileCatcher]);

    // Upload button
    const uploadButton = document.createElement("button");
    uploadButton.innerText = "Upload";
    uploadButton.className = "buttons upload-button";
    uploadButton.setAttribute("aria-label", "Upload selected files");
    uploadButton.addEventListener("click", this.handleUpload.bind(this));

    // Reset button
    const resetButton = document.createElement("button");
    resetButton.innerText = "Reset";
    resetButton.className = "buttons reset-button";
    resetButton.setAttribute("aria-label", "Clear all selected files");
    resetButton.addEventListener("click", this.handleReset.bind(this));

    // Left container (controls)
    const leftDiv = this.createDiv("left-container", "left-container", [
      uploadLabel,
      uploadInput,
      uploadButton,
      resetButton,
    ]);

    // Right container (drop zone)
    const rightDiv = this.createDiv("right-container", "right-container", [filesHolder]);
    rightDiv.setAttribute("aria-label", "Drag and drop zone");

    // Main container
    const mainContainer = this.createDiv("main-container", "main-container", [
      leftDiv,
      rightDiv,
    ]);

    uploadForm.appendChild(mainContainer);
    return uploadForm;
  }

  /**
   * Helper to create div elements
   */
  private createDiv(
    divId: string,
    className = "",
    childElements?: HTMLElement[]
  ): HTMLDivElement {
    const div = document.createElement("div");
    div.id = divId;
    if (className) {
      div.className = className;
    }
    if (childElements && childElements.length > 0) {
      childElements.forEach((child) => div.appendChild(child));
    }
    return div;
  }

  /**
   * Handle keyboard navigation on label
   */
  private handleLabelKeydown(e: KeyboardEvent): void {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      getElementById("file-upload")?.click();
    }
  }

  /**
   * Handle file browse (input change)
   */
  private handleBrowse(e: Event): void {
    e.preventDefault();
    const files = (e.target as HTMLInputElement).files;
    if (files && files.length > 0) {
      this.fileListManager.addFiles(files);
    }
  }

  /**
   * Handle files dropped in drop zone
   */
  private handleFilesDrop(files: FileList): void {
    this.fileListManager.addFiles(files);
  }

  /**
   * Handle upload button click
   */
  private async handleUpload(e: MouseEvent): Promise<void> {
    e.preventDefault();

    const pendingFiles = this.fileListManager.getFilesByStatus(UploadStatus.PENDING)
      .concat(this.fileListManager.getFilesByStatus(UploadStatus.FAILED));

    if (pendingFiles.length === 0) {
      this.notificationManager.show('No files to upload', 'warning');
      return;
    }

    const { successCount, failCount } = await this.fileUploadService.uploadFiles(
      pendingFiles,
      this.entityReference
    );

    // Show summary notification
    if (successCount > 0 && failCount === 0) {
      this.notificationManager.show(`Successfully uploaded ${successCount} file(s)`, 'success');
    } else if (successCount > 0 && failCount > 0) {
      this.notificationManager.show(`Uploaded ${successCount} file(s), ${failCount} failed`, 'warning');
    } else {
      this.notificationManager.show(`Failed to upload ${failCount} file(s)`, 'error');
    }
  }

  /**
   * Handle reset button click
   */
  private handleReset(e: MouseEvent): void {
    e.preventDefault();

    if (this.fileListManager.hasUploadingFiles()) {
      this.notificationManager.show('Cannot reset while files are uploading', 'warning');
      return;
    }

    this.fileListManager.clearAll();
    this.notificationManager.show('All files cleared', 'info');
  }

  public updateView(_context: ComponentFramework.Context<IInputs>): void {
    // Context updated if needed in future
  }

  public getOutputs(): IOutputs {
    return {};
  }

  public destroy(): void {
    this.fileListManager.clearAll();
  }
}
