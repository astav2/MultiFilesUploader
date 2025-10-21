/**
 * Service for handling Dynamics 365 Web API operations
 */
import { AttachedFile, EntityReference } from '../types';
import { getCollectionNameFromLogicalName } from '../utils';

export class WebAPIService {
  private context: ComponentFramework.Context<any>;

  constructor(context: ComponentFramework.Context<any>) {
    this.context = context;
  }

  /**
   * Create an annotation record in Dynamics 365
   */
  async createAnnotation(
    file: AttachedFile,
    entityReference: EntityReference
  ): Promise<void> {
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
      objecttypecode: entityReference.typeName,
      [`objectid_${entityReference.typeName}@odata.bind`]:
        `/${getCollectionNameFromLogicalName(entityReference.typeName)}(${entityReference.id})`
    };

    return new Promise((resolve, reject) => {
      this.context.webAPI.createRecord("annotation", notesEntity).then(
        () => {
          console.log(`Successfully uploaded: ${file.fileName}`);
          resolve();
        },
        (errorResponse: unknown) => {
          console.error(`Failed to upload ${file.fileName}:`, errorResponse);
          reject(errorResponse);
        }
      );
    });
  }
}
