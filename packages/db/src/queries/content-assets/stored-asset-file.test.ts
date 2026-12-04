import { MOCK_STARTER_IMAGE_URL } from '@shinefold/db/testing/content-assets/fixtures';

import { isStoredAssetFileUrl } from './stored-asset-file';

const MOCK_BLOB_URL =
  'https://store.blob.vercel-storage.com/tenants/t/media/a.png';
const MOCK_DATA_URL = 'data:image/png;base64,AAAA';

describe(isStoredAssetFileUrl, () => {
  it('reads a Blob store URL as a stored file', () => {
    expect(isStoredAssetFileUrl(MOCK_BLOB_URL)).toBe(true);
  });

  it.each([
    {
      scenario: 'a starter placeholder’s static path',
      url: MOCK_STARTER_IMAGE_URL,
    },
    { scenario: 'a URL of another scheme', url: MOCK_DATA_URL },
  ])('reads $scenario as no stored file', ({ url }) => {
    expect(isStoredAssetFileUrl(url)).toBe(false);
  });
});
