/**
 * Represents an attached file with metadata for D365 annotation
 */
export class AttachedFile implements ComponentFramework.FileObject {
  constructor(
    public annotationId: string,
    public fileName: string,
    public mimeType: string,
    public fileContent: string,
    public fileSize: number
  ) {}
}
