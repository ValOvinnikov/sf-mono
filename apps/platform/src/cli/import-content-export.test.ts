import { faker } from '@faker-js/faker';
import { CONTENT_EXPORT_LOG } from '@platform/constants/content-export';
import { IMAGE_CONTENT_TYPE } from '@platform/constants/upload';
import { getPlatformTenant } from '@platform/server/tenants/get-platform-tenant';
import { mockAdmin } from '@platform/testing/admins/fixtures';
import {
  MOCK_BLOB_TOKEN,
  mockPutBlobResult,
} from '@platform/testing/blob/fixtures';
import { MOCK_CONTENT_MODEL_CONTEXT } from '@platform/testing/content-editor/fixtures';
import {
  MOCK_EXPORT_IMAGE_ID,
  MOCK_EXPORT_ORIGINAL_FILENAME,
  mockExportDocument,
  mockExportImageField,
  mockExportImageReference,
  type TMockContentExport,
  writeMockContentExport,
} from '@platform/testing/content-export/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import { MOCK_POSTGRES_CONTENT_SOURCE } from '@platform/testing/tenants/content-source';
import { mockTenant } from '@platform/testing/tenants/mock-tenant';
import {
  buildMockJpegBuffer,
  MOCK_JPEG_HEIGHT,
  MOCK_JPEG_WIDTH,
} from '@platform/testing/upload/fixtures';
import { logger } from '@platform/utils/logger/logger';
import { okResult } from '@shinefold/utils';
import { toDraftId } from '@shinefold/utils/sanity-document-id';
import { put } from '@vercel/blob';

import { runContentExportImport } from './import-content-export';

const { queryMocks } = vi.hoisted(() => ({
  queryMocks: {
    getAdminByUserId: vi.fn(),
    listContentAssetsByIds: vi.fn(),
    createContentAssetIfMissing: vi.fn(),
    sumContentAssetStorageBytes: vi.fn(),
    replaceContentDocument: vi.fn(),
    getContentDocument: vi.fn(),
    saveContentDocumentDraft: vi.fn(),
    raiseTenantContentVersion: vi.fn(),
  },
}));

vi.mock('@shinefold/db', () => ({
  queries: {
    admins: { getAdminByUserId: queryMocks.getAdminByUserId },
    contentAssets: {
      listContentAssetsByIds: queryMocks.listContentAssetsByIds,
      createContentAssetIfMissing: queryMocks.createContentAssetIfMissing,
      sumContentAssetStorageBytes: queryMocks.sumContentAssetStorageBytes,
    },
    contentDocuments: {
      replaceContentDocument: queryMocks.replaceContentDocument,
      getContentDocument: queryMocks.getContentDocument,
      saveContentDocumentDraft: queryMocks.saveContentDocumentDraft,
    },
    tenants: {
      raiseTenantContentVersion: queryMocks.raiseTenantContentVersion,
    },
  },
}));
vi.mock('@platform/server/tenants/get-platform-tenant', () => ({
  getPlatformTenant: vi.fn(),
}));
vi.mock('@platform/server/content-editor/build-content-model-context', () => ({
  buildContentModelContext: vi.fn(async () => MOCK_CONTENT_MODEL_CONTEXT),
}));
vi.mock('@platform/server/auth/require-content-editor');
vi.mock('@platform/utils/env/env');
vi.mock(import('@vercel/blob'), async (importOriginal) => ({
  ...(await importOriginal()),
  put: vi.fn(),
  del: vi.fn(),
}));

faker.seed(8539);

const MOCK_TENANT = mockTenant(MOCK_POSTGRES_CONTENT_SOURCE);
const MOCK_USER_ID = faker.string.uuid();
const MOCK_PUBLISHED = {
  ...mockExportDocument(),
  image: mockExportImageField(),
};
const MOCK_DRAFT_ONLY = mockExportDocument();
const MOCK_STORED_URL = faker.internet.url();
const MOCK_UNKNOWN_TYPE = faker.lorem.word();
const writeFlags = (file: string) => [
  `--tenant-id=${MOCK_TENANT.id}`,
  `--file=${file}`,
  `--user-id=${MOCK_USER_ID}`,
];
const DRY_RUN_FLAG = '--dry-run';

const expectNothingWritten = () => {
  expect(put).not.toHaveBeenCalled();
  expect(queryMocks.createContentAssetIfMissing).not.toHaveBeenCalled();
  expect(queryMocks.replaceContentDocument).not.toHaveBeenCalled();
  expect(queryMocks.saveContentDocumentDraft).not.toHaveBeenCalled();
  expect(queryMocks.raiseTenantContentVersion).not.toHaveBeenCalled();
};

describe(runContentExportImport, () => {
  let image: Buffer;
  let written: TMockContentExport;

  beforeAll(async () => {
    image = await buildMockJpegBuffer();
  });

  beforeEach(async () => {
    process.exitCode = undefined;
    Object.assign(mockedEnv, { BLOB_READ_WRITE_TOKEN: MOCK_BLOB_TOKEN });
    vi.mocked(getPlatformTenant).mockResolvedValue(MOCK_TENANT);
    queryMocks.getAdminByUserId.mockResolvedValue(
      mockAdmin({ userId: MOCK_USER_ID }),
    );
    queryMocks.listContentAssetsByIds.mockResolvedValue([]);
    queryMocks.createContentAssetIfMissing.mockResolvedValue(true);
    queryMocks.sumContentAssetStorageBytes.mockResolvedValue(0);
    queryMocks.saveContentDocumentDraft.mockResolvedValue(
      okResult({ revision: 1 }),
    );
    vi.mocked(put).mockResolvedValue(
      mockPutBlobResult({ url: MOCK_STORED_URL }),
    );
    written = await writeMockContentExport(
      [
        MOCK_PUBLISHED,
        { ...MOCK_DRAFT_ONLY, _id: toDraftId(MOCK_DRAFT_ONLY._id) },
        { _id: MOCK_EXPORT_IMAGE_ID, _type: 'sanity.imageAsset' },
      ],
      image,
    );
  });

  afterEach(async () => {
    process.exitCode = undefined;
    await written.remove();
  });

  describe('on a real run', () => {
    beforeEach(async () => {
      await runContentExportImport(writeFlags(written.file));
    });

    it('uploads each image under the id its documents refer to', async () => {
      const [[tenantId, { blurPlaceholder, ...asset }] = []] =
        queryMocks.createContentAssetIfMissing.mock.calls;
      expect({ tenantId, asset, hasBlur: Boolean(blurPlaceholder) }).toEqual({
        tenantId: MOCK_TENANT.id,
        asset: {
          id: MOCK_EXPORT_IMAGE_ID,
          url: MOCK_STORED_URL,
          mediaType: IMAGE_CONTENT_TYPE.JPEG,
          sizeBytes: image.byteLength,
          width: MOCK_JPEG_WIDTH,
          height: MOCK_JPEG_HEIGHT,
          originalFilename: MOCK_EXPORT_ORIGINAL_FILENAME,
          createdBy: MOCK_USER_ID,
        },
        hasBlur: true,
      });
    });

    it('writes each published document by its id, pointing at its image', async () => {
      expect(queryMocks.replaceContentDocument.mock.calls).toEqual([
        [
          MOCK_TENANT.id,
          { ...MOCK_PUBLISHED, image: mockExportImageReference() },
        ],
      ]);
    });

    it('keeps a document that exists only as a draft as a draft', async () => {
      expect(queryMocks.saveContentDocumentDraft).toHaveBeenCalledWith(
        MOCK_TENANT.id,
        MOCK_DRAFT_ONLY,
        undefined,
        MOCK_USER_ID,
      );
    });

    it('raises the content version after writing', async () => {
      expect(queryMocks.raiseTenantContentVersion).toHaveBeenCalledWith(
        MOCK_TENANT.id,
      );
    });
  });

  it('does not upload an image a previous run already recorded', async () => {
    queryMocks.listContentAssetsByIds.mockResolvedValueOnce([
      { id: MOCK_EXPORT_IMAGE_ID },
    ]);

    await runContentExportImport(writeFlags(written.file));

    expect(put).not.toHaveBeenCalled();
  });

  it('prints the counts on a dry run and writes nothing', async () => {
    await runContentExportImport([
      `--tenant-id=${MOCK_TENANT.id}`,
      `--file=${written.file}`,
      DRY_RUN_FLAG,
    ]);

    expect(logger.info).toHaveBeenCalledWith(CONTENT_EXPORT_LOG.PLANNED, {
      tenantId: MOCK_TENANT.id,
      documents: 1,
      drafts: 1,
      assets: 1,
      skipped: 1,
    });
    expectNothingWritten();
  });

  it('lists a document the content model cannot read and carries on', async () => {
    await written.remove();
    const unknown = mockExportDocument({ _type: MOCK_UNKNOWN_TYPE });
    written = await writeMockContentExport([unknown, MOCK_DRAFT_ONLY], image);

    await runContentExportImport(writeFlags(written.file));

    expect(logger.warn).toHaveBeenCalledWith(
      CONTENT_EXPORT_LOG.DOCUMENT_INVALID,
      {
        id: unknown._id,
        type: MOCK_UNKNOWN_TYPE,
        isTypeUnknown: true,
        problems: [],
      },
    );
    expect(queryMocks.replaceContentDocument).toHaveBeenCalledTimes(2);
  });

  it.each([
    [
      'an unknown tenant',
      CONTENT_EXPORT_LOG.TENANT_NOT_FOUND,
      () => vi.mocked(getPlatformTenant).mockResolvedValueOnce(undefined),
    ],
    [
      'a tenant on Sanity',
      CONTENT_EXPORT_LOG.TENANT_NOT_ON_POSTGRES,
      () => vi.mocked(getPlatformTenant).mockResolvedValueOnce(mockTenant()),
    ],
    [
      'a user who is not an operator',
      CONTENT_EXPORT_LOG.OPERATOR_NOT_FOUND,
      () => queryMocks.getAdminByUserId.mockResolvedValueOnce(undefined),
    ],
  ])('refuses %s and writes nothing', async (_scenario, event, arrange) => {
    arrange();

    await runContentExportImport(writeFlags(written.file));

    expect(logger.error).toHaveBeenCalledWith(event, expect.any(Object));
    expect(process.exitCode).toBe(1);
    expectNothingWritten();
  });

  it('refuses an unreadable file and writes nothing', async () => {
    await runContentExportImport(writeFlags(`${written.file}.missing`));

    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EXPORT_LOG.FILE_UNREADABLE,
      { tenantId: MOCK_TENANT.id },
    );
    expect(process.exitCode).toBe(1);
    expectNothingWritten();
  });

  it('refuses a real run with no operator to attribute it to', async () => {
    await runContentExportImport(writeFlags(written.file).slice(0, 2));

    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EXPORT_LOG.ARGUMENTS_INVALID,
      undefined,
    );
    expectNothingWritten();
  });
});
