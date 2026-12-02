import { MEDIA_FILENAME_MAX_LENGTH } from '@platform/constants/media';
import {
  MOCK_BLOB_SUFFIX,
  MOCK_MEDIA_FILENAME,
} from '@platform/testing/media/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';

import {
  isMediaBlobPathname,
  mediaBlobPathname,
  toMediaFilename,
} from './media-blob-path';

describe(toMediaFilename, () => {
  it.each([
    { scenario: 'a POSIX path', name: `photos/${MOCK_MEDIA_FILENAME}` },
    { scenario: 'a Windows path', name: `C:\\photos\\${MOCK_MEDIA_FILENAME}` },
  ])('keeps only the last segment of $scenario', ({ name }) => {
    expect(toMediaFilename(name)).toBe(MOCK_MEDIA_FILENAME);
  });

  it('trims a long filename to the stored length', () => {
    const name = MOCK_MEDIA_FILENAME.repeat(MEDIA_FILENAME_MAX_LENGTH);

    expect(toMediaFilename(name)).toBe(
      name.slice(0, MEDIA_FILENAME_MAX_LENGTH),
    );
  });
});

describe(isMediaBlobPathname, () => {
  it('accepts a file in the site’s media folder', () => {
    expect(
      isMediaBlobPathname(
        MOCK_TENANT_ID,
        mediaBlobPathname(MOCK_TENANT_ID, MOCK_MEDIA_FILENAME),
      ),
    ).toBe(true);
  });

  it('accepts a longest name once Blob has added its random suffix', () => {
    const pathname = mediaBlobPathname(
      MOCK_TENANT_ID,
      MOCK_MEDIA_FILENAME.repeat(MEDIA_FILENAME_MAX_LENGTH),
    );

    expect(
      isMediaBlobPathname(MOCK_TENANT_ID, `${pathname}-${MOCK_BLOB_SUFFIX}`),
    ).toBe(true);
  });

  it.each([
    {
      scenario: 'another site’s media folder',
      pathname: mediaBlobPathname(MOCK_MEDIA_FILENAME, MOCK_MEDIA_FILENAME),
    },
    {
      scenario: 'a nested folder',
      pathname: `${mediaBlobPathname(MOCK_TENANT_ID, MOCK_MEDIA_FILENAME)}/${MOCK_MEDIA_FILENAME}`,
    },
    {
      scenario: 'the folder itself',
      pathname: mediaBlobPathname(MOCK_TENANT_ID, ''),
    },
  ])('refuses $scenario', ({ pathname }) => {
    expect(isMediaBlobPathname(MOCK_TENANT_ID, pathname)).toBe(false);
  });
});
