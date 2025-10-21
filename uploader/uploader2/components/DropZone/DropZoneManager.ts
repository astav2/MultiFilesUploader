/**
 * DropZoneManager component for handling drag and drop functionality
 */

export class DropZoneManager {
  private dropZoneElement: HTMLElement | null = null;

  /**
   * Initialize the drop zone
   */
  init(dropZoneElement: HTMLElement, onFilesDrop: (files: FileList) => void): void {
    this.dropZoneElement = dropZoneElement;

    dropZoneElement.addEventListener("dragover", this.handleDragOver.bind(this));
    dropZoneElement.addEventListener("dragleave", this.handleDragLeave.bind(this));
    dropZoneElement.addEventListener("drop", (e: DragEvent) => {
      this.handleDrop(e, onFilesDrop);
    });
  }

  /**
   * Handle drag over event
   */
  private handleDragOver(e: DragEvent): void {
    e.stopPropagation();
    e.preventDefault();

    if (this.dropZoneElement && e.type === "dragover") {
      this.dropZoneElement.classList.add("drag-over");
    }
  }

  /**
   * Handle drag leave event
   */
  private handleDragLeave(e: DragEvent): void {
    e.stopPropagation();
    e.preventDefault();

    if (this.dropZoneElement) {
      this.dropZoneElement.classList.remove("drag-over");
    }
  }

  /**
   * Handle drop event
   */
  private handleDrop(e: DragEvent, onFilesDrop: (files: FileList) => void): void {
    e.preventDefault();
    e.stopPropagation();

    if (this.dropZoneElement) {
      this.dropZoneElement.classList.remove("drag-over");
    }

    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      onFilesDrop(files);
    }
  }
}
