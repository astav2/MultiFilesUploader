/**
 * Unit tests for WebAPIService
 */

import { WebAPIService } from '../../../uploader2/services/WebAPIService';
import { AttachedFile, EntityReference } from '../../../uploader2/types';

describe('WebAPIService', () => {
  let service: WebAPIService;
  let mockContext: any;

  beforeEach(() => {
    mockContext = {
      webAPI: {
        createRecord: jest.fn()
      }
    };

    service = new WebAPIService(mockContext);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createAnnotation', () => {
    test('should create annotation record successfully', async () => {
      const file = new AttachedFile(
        '',
        'test.txt',
        'text/plain',
        'data:text/plain;base64,dGVzdCBjb250ZW50',
        100
      );

      const entityRef = new EntityReference('account', '123-456');

      mockContext.webAPI.createRecord.mockResolvedValue({ id: 'annotation-id' });

      await service.createAnnotation(file, entityRef);

      expect(mockContext.webAPI.createRecord).toHaveBeenCalledWith(
        'annotation',
        expect.objectContaining({
          documentbody: 'dGVzdCBjb250ZW50',
          filename: 'test.txt',
          mimetype: 'text/plain',
          subject: 'test.txt',
          objecttypecode: 'account'
        })
      );
    });

    test('should handle create annotation failure', async () => {
      const file = new AttachedFile(
        '',
        'test.txt',
        'text/plain',
        'data:text/plain;base64,dGVzdCBjb250ZW50',
        100
      );

      const entityRef = new EntityReference('account', '123-456');

      mockContext.webAPI.createRecord.mockRejectedValue(new Error('API Error'));

      await expect(service.createAnnotation(file, entityRef)).rejects.toThrow('API Error');
    });

    test('should strip base64 prefix from file content', async () => {
      const file = new AttachedFile(
        '',
        'test.txt',
        'text/plain',
        'data:text/plain;base64,CONTENT',
        100
      );

      const entityRef = new EntityReference('account', '123-456');

      mockContext.webAPI.createRecord.mockResolvedValue({ id: 'annotation-id' });

      await service.createAnnotation(file, entityRef);

      const callArgs = mockContext.webAPI.createRecord.mock.calls[0][1];
      expect(callArgs.documentbody).toBe('CONTENT');
      expect(callArgs.documentbody).not.toContain('data:');
    });

    test('should create correct odata bind string', async () => {
      const file = new AttachedFile(
        '',
        'test.txt',
        'text/plain',
        'data:text/plain;base64,dGVzdCBjb250ZW50',
        100
      );

      const entityRef = new EntityReference('account', 'abc-123');

      mockContext.webAPI.createRecord.mockResolvedValue({ id: 'annotation-id' });

      await service.createAnnotation(file, entityRef);

      const callArgs = mockContext.webAPI.createRecord.mock.calls[0][1];
      expect(callArgs['objectid_account@odata.bind']).toBe('/accounts(abc-123)');
    });
  });
});
