import { MOCK_MEDIA_FILENAME } from '@platform/testing/media/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';

import {
  parseMediaUploadPayload,
  serializeMediaUploadPayload,
} from './media-upload-payload';

const MOCK_PAYLOAD = { tenantId: MOCK_TENANT_ID, sizeBytes: 1 };

describe(parseMediaUploadPayload, () => {
  it('reads back a serialised payload', () => {
    expect(
      parseMediaUploadPayload(serializeMediaUploadPayload(MOCK_PAYLOAD)),
    ).toEqual(MOCK_PAYLOAD);
  });

  it.each([
    { scenario: 'no payload', raw: null },
    { scenario: 'text that is not JSON', raw: MOCK_MEDIA_FILENAME },
    {
      scenario: 'a payload with no size',
      raw: JSON.stringify({ tenantId: MOCK_TENANT_ID }),
    },
  ])('reads $scenario as nothing', ({ raw }) => {
    expect(parseMediaUploadPayload(raw)).toBeUndefined();
  });
});
