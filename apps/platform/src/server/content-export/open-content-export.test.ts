import { mkdir, symlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { faker } from '@faker-js/faker';
import {
  SANITY_EXPORT_ASSET_KIND,
  SANITY_EXPORT_FILE,
} from '@platform/constants/content-export';
import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import {
  MOCK_EXPORT_IMAGE_ID,
  MOCK_EXPORT_ORIGINAL_FILENAME,
  mockExportDocument,
  mockExportImageAssetDocument,
  type TMockContentExport,
  writeMockContentExport,
} from '@platform/testing/content-export/fixtures';
import { buildMockJpegBuffer } from '@platform/testing/upload/fixtures';
import { c as createTar } from 'tar';

import { toExportAssetFolder } from './export-asset-id';
import { openContentExport } from './open-content-export';

faker.seed(8538);

const MOCK_DOCUMENT = mockExportDocument();
const MOCK_OUTSIDE_FILENAME = faker.system.commonFileName(
  DETECTED_IMAGE_TYPE.JPG,
);
const MOCK_LINKED_EXPORT_FOLDER = faker.lorem.slug();
const MOCK_IMAGE_FOLDER = toExportAssetFolder(SANITY_EXPORT_ASSET_KIND.IMAGE);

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

  it('names an image by its asset document when the asset map has no name for it', async () => {
    const unmapped = await writeMockContentExport(
      [MOCK_DOCUMENT, mockExportImageAssetDocument()],
      image,
      { hasAssetMap: false },
    );
    const opened = await openContentExport(unmapped.file);
    await opened.close();
    await unmapped.remove();

    expect(opened.assetFiles[0]?.originalFilename).toBe(
      MOCK_EXPORT_ORIGINAL_FILENAME,
    );
  });

  it('never extracts a link, so no file outside the export is read', async () => {
    const outside = path.join(
      path.dirname(written.file),
      MOCK_OUTSIDE_FILENAME,
    );
    await writeFile(outside, image);
    const root = path.dirname(written.file);
    const linked = path.join(root, MOCK_LINKED_EXPORT_FOLDER);
    await mkdir(path.join(linked, MOCK_IMAGE_FOLDER), { recursive: true });
    await writeFile(path.join(linked, SANITY_EXPORT_FILE.DATA), '');
    await symlink(
      outside,
      path.join(linked, MOCK_IMAGE_FOLDER, MOCK_OUTSIDE_FILENAME),
    );
    const file = path.join(root, `${MOCK_LINKED_EXPORT_FOLDER}.tar.gz`);
    await createTar({ gzip: true, file, cwd: root }, [
      MOCK_LINKED_EXPORT_FOLDER,
    ]);

    const opened = await openContentExport(file);
    await opened.close();

    expect(opened.assetFiles).toEqual([]);
  });

  it('rejects a file that is not an export', async () => {
    await expect(
      openContentExport(`${written.file}.missing`),
    ).rejects.toThrow();
  });
});
