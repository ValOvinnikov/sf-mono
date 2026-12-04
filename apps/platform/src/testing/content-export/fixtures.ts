import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { SANITY_BUILT_IN_TYPE } from '@platform/constants/content-editor';
import {
  SANITY_EXPORT_ASSET_KIND,
  SANITY_EXPORT_FILE,
} from '@platform/constants/content-export';
import { DETECTED_IMAGE_TYPE } from '@platform/constants/upload';
import {
  toExportAssetFolder,
  toExportAssetId,
} from '@platform/server/content-export/export-asset-id';
import {
  MOCK_JPEG_HEIGHT,
  MOCK_JPEG_WIDTH,
} from '@platform/testing/upload/fixtures';
import { PERSON_TYPE } from '@shinefold/config/constants';
import { createMockFaker } from '@shinefold/config/testing/mock-faker';
import type { TContentDocument } from '@shinefold/config/types';
import { c as createTar } from 'tar';

const exportFaker = createMockFaker(8537);

const MOCK_EXPORT_FOLDER = `${exportFaker.lorem.slug()}-export`;
const MOCK_IMAGE_HASH = exportFaker.string.hexadecimal({
  length: 40,
  casing: 'lower',
  prefix: '',
});
const IMAGE_FOLDER = toExportAssetFolder(SANITY_EXPORT_ASSET_KIND.IMAGE);

const MOCK_EXPORT_IMAGE_FILENAME = `${MOCK_IMAGE_HASH}-${MOCK_JPEG_WIDTH}x${MOCK_JPEG_HEIGHT}.${DETECTED_IMAGE_TYPE.JPG}`;
export const MOCK_EXPORT_IMAGE_ID = toExportAssetId(
  SANITY_EXPORT_ASSET_KIND.IMAGE,
  MOCK_EXPORT_IMAGE_FILENAME,
);
const MOCK_EXPORT_IMAGE_URL = `${SANITY_EXPORT_ASSET_KIND.IMAGE}@file://./${IMAGE_FOLDER}/${MOCK_EXPORT_IMAGE_FILENAME}`;
export const MOCK_EXPORT_ORIGINAL_FILENAME = exportFaker.system.commonFileName(
  DETECTED_IMAGE_TYPE.JPG,
);

export const mockExportImageField = () => ({
  _type: SANITY_EXPORT_ASSET_KIND.IMAGE,
  _sanityAsset: MOCK_EXPORT_IMAGE_URL,
});

export const mockExportImageReference = () => ({
  _type: SANITY_EXPORT_ASSET_KIND.IMAGE,
  asset: { _type: SANITY_BUILT_IN_TYPE.REFERENCE, _ref: MOCK_EXPORT_IMAGE_ID },
});

export const mockExportImageAssetDocument = () => ({
  _id: MOCK_EXPORT_IMAGE_ID,
  _type: 'sanity.imageAsset',
  originalFilename: MOCK_EXPORT_ORIGINAL_FILENAME,
});

export const mockExportDocument = (
  overrides: Partial<TContentDocument> = {},
): TContentDocument => ({
  _id: exportFaker.string.uuid(),
  _type: PERSON_TYPE,
  name: exportFaker.person.fullName(),
  ...overrides,
});

export type TMockContentExport = { file: string; remove: () => Promise<void> };

export const writeMockContentExport = async (
  entries: readonly unknown[],
  image: Buffer,
  { hasAssetMap = true }: { hasAssetMap?: boolean } = {},
): Promise<TMockContentExport> => {
  const directory = await mkdtemp(path.join(tmpdir(), MOCK_EXPORT_FOLDER));
  const root = path.join(directory, MOCK_EXPORT_FOLDER);
  await mkdir(path.join(root, IMAGE_FOLDER), { recursive: true });
  await writeFile(
    path.join(root, SANITY_EXPORT_FILE.DATA),
    entries.map((entry) => JSON.stringify(entry)).join('\n'),
  );
  await writeFile(
    path.join(root, IMAGE_FOLDER, MOCK_EXPORT_IMAGE_FILENAME),
    image,
  );
  if (hasAssetMap) {
    await writeFile(
      path.join(root, SANITY_EXPORT_FILE.ASSET_MAP),
      JSON.stringify({
        [`${IMAGE_FOLDER}/${MOCK_EXPORT_IMAGE_FILENAME}`]: {
          originalFilename: MOCK_EXPORT_ORIGINAL_FILENAME,
        },
      }),
    );
  }
  const file = path.join(directory, `${MOCK_EXPORT_FOLDER}.tar.gz`);
  await createTar({ gzip: true, file, cwd: directory }, [MOCK_EXPORT_FOLDER]);

  return {
    file,
    remove: () => rm(directory, { recursive: true, force: true }),
  };
};
