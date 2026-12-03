import { faker } from '@faker-js/faker';
import {
  MOCK_EXPORT_IMAGE_ID,
  MOCK_EXPORT_ORIGINAL_FILENAME,
  mockExportDocument,
  type TMockContentExport,
  writeMockContentExport,
} from '@platform/testing/content-export/fixtures';
import { buildMockJpegBuffer } from '@platform/testing/upload/fixtures';

import { openContentExport } from './open-content-export';

faker.seed(8538);

const MOCK_DOCUMENT = mockExportDocument();

describe(openContentExport, () => {
  let image: Buffer;
  let written: TMockContentExport;

  beforeAll(async () => {
    image = await buildMockJpegBuffer();
  });

  beforeEach(async () => {
    written = await writeMockContentExport([MOCK_DOCUMENT], image);
  });

  afterEach(async () => {
    await written.remove();
  });

  it('reads every entry and each image under the id documents refer to', async () => {
    const opened = await openContentExport(written.file);
    const [assetFile] = opened.assetFiles;
    const bytes = await assetFile?.read();
    await opened.close();

    expect({
      entries: opened.entries,
      id: assetFile?.id,
      originalFilename: assetFile?.originalFilename,
      isSameImage: bytes?.equals(image),
    }).toEqual({
      entries: [MOCK_DOCUMENT],
      id: MOCK_EXPORT_IMAGE_ID,
      originalFilename: MOCK_EXPORT_ORIGINAL_FILENAME,
      isSameImage: true,
    });
  });

  it('rejects a file that is not an export', async () => {
    await expect(
      openContentExport(`${written.file}.missing`),
    ).rejects.toThrow();
  });
});
