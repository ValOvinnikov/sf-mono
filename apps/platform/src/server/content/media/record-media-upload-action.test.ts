import { MEDIA_LOG, MEDIA_MAX_DIMENSION_PX } from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE, UPLOAD_REFUSAL } from '@platform/constants/upload';
import { requireTenantMembership } from '@platform/server/auth/require-tenant-membership';
import { revalidateAssetUsers } from '@platform/server/content/media/revalidate-asset-users';
import { MOCK_BLOB_TOKEN } from '@platform/testing/blob/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import { mockMediaHeadResult } from '@platform/testing/media/blob-head';
import {
  MOCK_DENIED_MEDIA_UPLOADER_CASES,
  MOCK_MEDIA_FILENAME,
  MOCK_MEDIA_SAVE_ERROR_MESSAGE,
  MOCK_REWRITTEN_FILENAME,
  MOCK_SAME_LENGTH_SCRIPTED_SVG,
  MOCK_SVG_VIEWBOX_HEIGHT,
  MOCK_SVG_VIEWBOX_WIDTH,
  mockBlobUrl,
} from '@platform/testing/media/fixtures';
import { mockContentEditorContext } from '@platform/testing/memberships/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import {
  buildMockJpegBuffer,
  buildPngBuffer,
  MOCK_JPEG_HEIGHT,
  MOCK_JPEG_WIDTH,
} from '@platform/testing/upload/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { logger } from '@platform/utils/logger/logger';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import {
  ACTION_OUTCOME,
  ERROR_CODE,
  NEXT_NAVIGATION_ERROR,
} from '@shinefold/config';
import {
  MOCK_STARTER_IMAGE_URL,
  mockContentAssetRow,
} from '@shinefold/db/testing/content-assets/fixtures';
import { errorResult, okResult } from '@shinefold/utils';
import { BlobNotFoundError, del, head, put } from '@vercel/blob';

import { recordMediaUploadAction } from './record-media-upload-action';

const {
  sumStorageBytesMock,
  recordContentAssetMock,
  listUnrecordedContentAssetUrlsMock,
  getContentAssetMock,
  replaceContentAssetFileMock,
  takeBackReplacedFileMock,
} = vi.hoisted(() => ({
  sumStorageBytesMock: vi.fn(),
  recordContentAssetMock: vi.fn(),
  listUnrecordedContentAssetUrlsMock: vi.fn(),
  getContentAssetMock: vi.fn(),
  replaceContentAssetFileMock: vi.fn(),
  takeBackReplacedFileMock: vi.fn(),
}));

vi.mock('@platform/server/auth/require-tenant-membership');
vi.mock('@platform/server/auth/resolve-dashboard-tenant');
vi.mock('@platform/utils/env/env');
vi.mock('@platform/server/content/media/revalidate-asset-users');
vi.mock('next/server');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentAssets: {
      sumContentAssetStorageBytes: sumStorageBytesMock,
      recordContentAsset: recordContentAssetMock,
      listUnrecordedContentAssetUrls: listUnrecordedContentAssetUrlsMock,
      getContentAsset: getContentAssetMock,
      replaceContentAssetFile: replaceContentAssetFileMock,
      takeBackReplacedFile: takeBackReplacedFileMock,
    },
  },
}));
vi.mock(import('@vercel/blob'), async (importOriginal) => ({
  ...(await importOriginal()),
  head: vi.fn(),
  put: vi.fn(),
  del: vi.fn(),
}));

const BLUR_PLACEHOLDER_PREFIX = `data:${IMAGE_CONTENT_TYPE.WEBP};base64,`;
const MOCK_REWRITTEN_URL = mockBlobUrl(
  mediaBlobPathname(MOCK_TENANT_ID, MOCK_REWRITTEN_FILENAME),
);
const editorContext = mockContentEditorContext();
const { userId } = editorContext.membership;
const { mediaUploadBytes, mediaStorageBytes } =
  editorContext.tenant.entitlements;

const fetchMock = vi.fn();
const MOCK_BITMAP_SIGNATURE = 'BM';
const MOCK_SCRIPT_TAG = '<script';
const MOCK_QUARTER_TURN_ORIENTATION = 6;
const MOCK_STORAGE_LIMIT_EXCEEDED = errorResult(
  ERROR_CODE.DB_STORAGE_LIMIT_EXCEEDED,
);
const UPLOAD_NOT_OURS_FAILURE = {
  outcome: ACTION_OUTCOME.REFUSED,
  reason: UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
};

const storeUpload = (bytes: Buffer, contentType: string) => {
  const blob = mockMediaHeadResult({ size: bytes.byteLength, contentType });
  vi.mocked(head).mockResolvedValueOnce(blob);
  fetchMock.mockResolvedValueOnce(new Response(new Uint8Array(bytes)));
  return blob;
};

const recordUpload = (url: string) =>
  recordMediaUploadAction(MOCK_TENANT_ID, url, MOCK_MEDIA_FILENAME);

describe(recordMediaUploadAction, () => {
  let jpeg: Buffer;

  beforeAll(async () => {
    jpeg = await buildMockJpegBuffer();
  });

  beforeEach(() => {
    Object.assign(mockedEnv, { BLOB_READ_WRITE_TOKEN: MOCK_BLOB_TOKEN });
    vi.stubGlobal('fetch', fetchMock);
    vi.mocked(requireTenantMembership).mockResolvedValue(editorContext);
    sumStorageBytesMock.mockResolvedValue(0);
    listUnrecordedContentAssetUrlsMock.mockImplementation(
      async (urls: string[]) => urls,
    );
    recordContentAssetMock.mockImplementation(async (tenantId, upload) =>
      okResult(mockContentAssetRow(tenantId, upload)),
    );
    vi.mocked(put).mockResolvedValue({
      url: MOCK_REWRITTEN_URL,
      downloadUrl: MOCK_REWRITTEN_URL,
      pathname: mediaBlobPathname(MOCK_TENANT_ID, MOCK_REWRITTEN_FILENAME),
      contentType: IMAGE_CONTENT_TYPE.SVG,
      contentDisposition: MOCK_MEDIA_FILENAME,
      etag: MOCK_MEDIA_FILENAME,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe('for a photo within the limits', () => {
    let url: string;

    beforeEach(() => {
      ({ url } = storeUpload(jpeg, IMAGE_CONTENT_TYPE.JPEG));
    });

    it('records it with its real size, dimensions, filename and blur', async () => {
      await recordUpload(url);

      const [[tenantId, { blurPlaceholder, ...upload }, storageLimit] = []] =
        recordContentAssetMock.mock.calls;
      expect(tenantId).toBe(MOCK_TENANT_ID);
      expect(upload).toEqual({
        url,
        mediaType: IMAGE_CONTENT_TYPE.JPEG,
        sizeBytes: jpeg.byteLength,
        width: MOCK_JPEG_WIDTH,
        height: MOCK_JPEG_HEIGHT,
        originalFilename: MOCK_MEDIA_FILENAME,
        createdBy: userId,
      });
      expect(storageLimit).toBe(mediaStorageBytes);
      expect(blurPlaceholder.startsWith(BLUR_PLACEHOLDER_PREFIX)).toBe(true);
    });

    it('refuses it and deletes it when a racing upload filled the storage first', async () => {
      recordContentAssetMock.mockResolvedValueOnce(MOCK_STORAGE_LIMIT_EXCEEDED);

      const result = await recordUpload(url);

      expect(result).toEqual({
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.STORAGE_FULL,
      });
      expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
    });

    it('refuses it and keeps its file when a racing call recorded it first', async () => {
      recordContentAssetMock.mockResolvedValueOnce(
        errorResult(ERROR_CODE.DB_URL_ALREADY_RECORDED),
      );

      const result = await recordUpload(url);

      expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
      expect(del).not.toHaveBeenCalled();
    });

    it('returns the recorded image and keeps its file', async () => {
      const result = await recordUpload(url);

      const [[, upload] = []] = recordContentAssetMock.mock.calls;
      const { id } = mockContentAssetRow(MOCK_TENANT_ID, upload);
      expect(result).toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        asset: { id, url },
      });
      expect(del).not.toHaveBeenCalled();
    });

    it('deletes it and reports a server error when recording fails', async () => {
      recordContentAssetMock.mockRejectedValueOnce(
        new Error(MOCK_MEDIA_SAVE_ERROR_MESSAGE),
      );

      const result = await recordUpload(url);

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
      expect(
        vi.mocked(logger).error.mock.calls.map(([event]) => event),
      ).toEqual([MEDIA_LOG.UPLOAD_FAILED]);
    });
  });

  it('records a phone photo turned a quarter with its displayed width and height', async () => {
    const rotated = await buildMockJpegBuffer(
      MOCK_JPEG_WIDTH,
      MOCK_JPEG_HEIGHT,
      MOCK_QUARTER_TURN_ORIENTATION,
    );
    const { url } = storeUpload(rotated, IMAGE_CONTENT_TYPE.JPEG);

    await recordUpload(url);

    const [[, { width, height }] = []] = recordContentAssetMock.mock.calls;
    expect({ width, height }).toEqual({
      width: MOCK_JPEG_HEIGHT,
      height: MOCK_JPEG_WIDTH,
    });
  });

  describe('for an SVG whose sanitised markup is as long as the upload', () => {
    let url: string;

    beforeEach(() => {
      ({ url } = storeUpload(
        Buffer.from(MOCK_SAME_LENGTH_SCRIPTED_SVG),
        IMAGE_CONTENT_TYPE.SVG,
      ));
    });

    it('deletes both copies when recording fails', async () => {
      recordContentAssetMock.mockRejectedValueOnce(
        new Error(MOCK_MEDIA_SAVE_ERROR_MESSAGE),
      );

      await recordUpload(url);

      expect(vi.mocked(del).mock.calls.map(([deleted]) => deleted)).toEqual([
        url,
        MOCK_REWRITTEN_URL,
      ]);
    });

    it('deletes both copies, and nothing else, when the storage is full', async () => {
      recordContentAssetMock.mockResolvedValueOnce(MOCK_STORAGE_LIMIT_EXCEEDED);

      await recordUpload(url);

      expect(vi.mocked(del).mock.calls.map(([deleted]) => deleted)).toEqual([
        url,
        MOCK_REWRITTEN_URL,
      ]);
    });

    describe('once recorded', () => {
      beforeEach(async () => {
        await recordUpload(url);
      });

      it('deletes the unsanitised original before recording the sanitised copy', async () => {
        const [deleteOrder] = vi.mocked(del).mock.invocationCallOrder;
        const [recordOrder] = recordContentAssetMock.mock.invocationCallOrder;
        expect(deleteOrder).toBeLessThan(recordOrder ?? 0);
        expect(vi.mocked(del).mock.calls.map(([deleted]) => deleted)).toEqual([
          url,
        ]);
      });

      it('records the sanitised copy, sized from its viewBox, with no blur', async () => {
        const [written] = vi
          .mocked(put)
          .mock.calls.map(([, body]) => String(body));
        const [[, upload] = []] = recordContentAssetMock.mock.calls;
        expect(written?.includes(MOCK_SCRIPT_TAG)).toBe(false);
        expect(upload).toEqual({
          url: MOCK_REWRITTEN_URL,
          mediaType: IMAGE_CONTENT_TYPE.SVG,
          sizeBytes: Buffer.byteLength(written ?? ''),
          width: MOCK_SVG_VIEWBOX_WIDTH,
          height: MOCK_SVG_VIEWBOX_HEIGHT,
          blurPlaceholder: null,
          originalFilename: MOCK_MEDIA_FILENAME,
          createdBy: userId,
        });
        expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
      });
    });
  });

  it.each([
    {
      scenario: 'plain text disguised as a JPEG',
      bytes: () => Buffer.from(MOCK_MEDIA_FILENAME),
      usedBytes: 0,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED,
      },
    },
    {
      scenario: 'a bitmap disguised as a JPEG',
      bytes: () => Buffer.from(MOCK_BITMAP_SIGNATURE),
      usedBytes: 0,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED,
      },
    },
    {
      scenario: 'a file over the plan’s per-upload limit',
      bytes: () => Buffer.concat([jpeg, Buffer.alloc(mediaUploadBytes)]),
      usedBytes: 0,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
        values: { limit: formatByteSize(mediaUploadBytes) },
      },
    },
    {
      scenario: 'an image wider than the largest side',
      bytes: () => buildPngBuffer(MEDIA_MAX_DIMENSION_PX + 1, 1),
      usedBytes: 0,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.IMAGE_TOO_LARGE,
        values: { size: MEDIA_MAX_DIMENSION_PX },
      },
    },
  ])(
    'refuses $scenario and deletes it',
    async ({ bytes, usedBytes, failure }) => {
      const upload = bytes();
      sumStorageBytesMock.mockResolvedValueOnce(
        usedBytes && mediaStorageBytes - upload.byteLength + usedBytes,
      );
      const { url } = storeUpload(upload, IMAGE_CONTENT_TYPE.JPEG);

      const result = await recordUpload(url);

      expect(result).toEqual(failure);
      expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
      expect(recordContentAssetMock).not.toHaveBeenCalled();
    },
  );

  it.each([
    { scenario: 'when it is full', leftBytes: () => 0 },
    { scenario: 'by how much is left', leftBytes: () => jpeg.byteLength - 1 },
  ])(
    'refuses a file larger than the storage left, saying so $scenario, and deletes it',
    async ({ leftBytes }) => {
      const left = leftBytes();
      sumStorageBytesMock.mockResolvedValueOnce(mediaStorageBytes - left);
      const { url } = storeUpload(jpeg, IMAGE_CONTENT_TYPE.JPEG);

      const result = await recordUpload(url);

      expect(result).toEqual(
        left
          ? {
              outcome: ACTION_OUTCOME.REFUSED,
              reason: UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
              values: { left: formatByteSize(left) },
            }
          : {
              outcome: ACTION_OUTCOME.REFUSED,
              reason: UPLOAD_REFUSAL.STORAGE_FULL,
            },
      );
      expect(del).toHaveBeenCalledWith(url, { token: MOCK_BLOB_TOKEN });
      expect(recordContentAssetMock).not.toHaveBeenCalled();
    },
  );

  describe('for a file an asset already uses', () => {
    it('refuses it, records nothing and keeps the file', async () => {
      listUnrecordedContentAssetUrlsMock.mockResolvedValueOnce([]);
      const { url } = storeUpload(jpeg, IMAGE_CONTENT_TYPE.JPEG);

      const result = await recordUpload(url);

      expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
      expect(recordContentAssetMock).not.toHaveBeenCalled();
      expect(del).not.toHaveBeenCalled();
      expect(put).not.toHaveBeenCalled();
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('keeps the file when the lookup fails', async () => {
      listUnrecordedContentAssetUrlsMock.mockRejectedValueOnce(
        new Error(MOCK_MEDIA_SAVE_ERROR_MESSAGE),
      );
      const { url } = storeUpload(jpeg, IMAGE_CONTENT_TYPE.JPEG);

      const result = await recordUpload(url);

      expect(result).toEqual({ outcome: ACTION_OUTCOME.SERVER_ERROR });
      expect(del).not.toHaveBeenCalled();
    });
  });

  describe('for a file that is not this site’s upload', () => {
    it.each([
      {
        scenario: 'another tenant’s media folder',
        arrange: () =>
          vi.mocked(head).mockResolvedValueOnce(
            mockMediaHeadResult({
              pathname: mediaBlobPathname(
                MOCK_MEDIA_FILENAME,
                MOCK_MEDIA_FILENAME,
              ),
            }),
          ),
      },
      {
        scenario: 'outside our store',
        arrange: () =>
          vi.mocked(head).mockRejectedValueOnce(new BlobNotFoundError()),
      },
    ])('refuses a file from $scenario and keeps it', async ({ arrange }) => {
      arrange();

      const result = await recordUpload(mockMediaHeadResult().url);

      expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
      expect(del).not.toHaveBeenCalled();
      expect(recordContentAssetMock).not.toHaveBeenCalled();
    });

    it('refuses a URL off our Blob host without asking the store', async () => {
      const result = await recordUpload(MOCK_MEDIA_FILENAME);

      expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
      expect(head).not.toHaveBeenCalled();
    });
  });

  it.each(MOCK_DENIED_MEDIA_UPLOADER_CASES)(
    '404s for $scenario and records nothing',
    async ({ context }) => {
      vi.mocked(requireTenantMembership).mockResolvedValueOnce(context);

      await expect(recordUpload(mockMediaHeadResult().url)).rejects.toThrow(
        NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
      );
      expect(head).not.toHaveBeenCalled();
      expect(recordContentAssetMock).not.toHaveBeenCalled();
    },
  );

  describe('when it replaces an image', () => {
    let url: string;
    let replaced: ReturnType<typeof mockContentAssetRow>;

    const replaceWith = (blobUrl: string) =>
      recordMediaUploadAction(
        MOCK_TENANT_ID,
        blobUrl,
        MOCK_MEDIA_FILENAME,
        replaced.id,
      );

    const replaceImage = (overrides: Partial<typeof replaced> = {}) => {
      replaced = mockContentAssetRow(MOCK_TENANT_ID, overrides);
      getContentAssetMock.mockResolvedValue(replaced);
      replaceContentAssetFileMock.mockResolvedValue(okResult(replaced));
      return replaceWith(url);
    };

    beforeEach(() => {
      ({ url } = storeUpload(jpeg, IMAGE_CONTENT_TYPE.JPEG));
      replaced = mockContentAssetRow(MOCK_TENANT_ID);
      takeBackReplacedFileMock.mockResolvedValue(false);
    });

    it('swaps the image’s file and records no new image', async () => {
      const result = await replaceImage();

      const [[tenantId, id, file, storageLimitBytes] = []] =
        replaceContentAssetFileMock.mock.calls;
      expect([tenantId, id, storageLimitBytes]).toEqual([
        MOCK_TENANT_ID,
        replaced.id,
        mediaStorageBytes,
      ]);
      expect(file).toMatchObject({
        url,
        mediaType: IMAGE_CONTENT_TYPE.JPEG,
        sizeBytes: jpeg.byteLength,
        width: MOCK_JPEG_WIDTH,
        height: MOCK_JPEG_HEIGHT,
        originalFilename: MOCK_MEDIA_FILENAME,
      });
      expect(file).not.toHaveProperty('createdBy');
      expect(recordContentAssetMock).not.toHaveBeenCalled();
      expect(result).toEqual({
        outcome: ACTION_OUTCOME.SUCCESS,
        asset: { id: replaced.id, url },
      });
    });

    describe('once replaced', () => {
      beforeEach(async () => {
        await replaceImage();
      });

      it('deletes the old file and keeps the new one', () => {
        expect(del).toHaveBeenCalledExactlyOnceWith(replaced.url, {
          token: MOCK_BLOB_TOKEN,
        });
      });

      it('tells the site about the pages that use the image', () => {
        expect(revalidateAssetUsers).toHaveBeenCalledExactlyOnceWith(
          MOCK_TENANT_ID,
          replaced.id,
        );
      });
    });

    it('leaves a starter placeholder’s static file in place', async () => {
      const result = await replaceImage({ url: MOCK_STARTER_IMAGE_URL });

      expect(result).toMatchObject({ outcome: ACTION_OUTCOME.SUCCESS });
      expect(del).not.toHaveBeenCalled();
    });

    describe('at the storage limit', () => {
      beforeEach(() => {
        sumStorageBytesMock.mockResolvedValue(mediaStorageBytes);
      });

      it('accepts a file that fits only once the old file is gone', async () => {
        const result = await replaceImage({ sizeBytes: jpeg.byteLength });

        expect(result).toMatchObject({ outcome: ACTION_OUTCOME.SUCCESS });
      });

      it('refuses a file that does not fit even once the old file is gone', async () => {
        const freedBytes = jpeg.byteLength - 1;

        const result = await replaceImage({ sizeBytes: freedBytes });

        expect(result).toEqual({
          outcome: ACTION_OUTCOME.REFUSED,
          reason: UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
          values: { left: formatByteSize(freedBytes) },
        });
        expect(replaceContentAssetFileMock).not.toHaveBeenCalled();
      });
    });

    it('refuses, storing nothing, when the image is gone', async () => {
      getContentAssetMock.mockResolvedValue(undefined);

      const result = await replaceWith(url);

      expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
      expect(replaceContentAssetFileMock).not.toHaveBeenCalled();
    });

    describe('once the image is found', () => {
      beforeEach(() => {
        getContentAssetMock.mockResolvedValue(replaced);
      });

      it('refuses and deletes only the new file when the storage fills meanwhile', async () => {
        replaceContentAssetFileMock.mockResolvedValue(
          MOCK_STORAGE_LIMIT_EXCEEDED,
        );

        const result = await replaceWith(url);

        expect(result).toEqual({
          outcome: ACTION_OUTCOME.REFUSED,
          reason: UPLOAD_REFUSAL.STORAGE_FULL,
        });
        expect(del).toHaveBeenCalledExactlyOnceWith(url, {
          token: MOCK_BLOB_TOKEN,
        });
        expect(revalidateAssetUsers).not.toHaveBeenCalled();
      });

      it('refuses and deletes the new file when the image goes meanwhile', async () => {
        replaceContentAssetFileMock.mockResolvedValue(
          errorResult(ERROR_CODE.DB_NOT_FOUND),
        );

        const result = await replaceWith(url);

        expect(result).toEqual(UPLOAD_NOT_OURS_FAILURE);
        expect(del).toHaveBeenCalledExactlyOnceWith(url, {
          token: MOCK_BLOB_TOKEN,
        });
        expect(revalidateAssetUsers).not.toHaveBeenCalled();
      });

      describe('once the file is swapped', () => {
        beforeEach(() => {
          replaceContentAssetFileMock.mockResolvedValue(okResult(replaced));
        });

        it('refuses and deletes only the new file when a racing write took the storage over', async () => {
          takeBackReplacedFileMock.mockResolvedValue(true);

          const result = await replaceWith(url);

          expect(takeBackReplacedFileMock).toHaveBeenCalledExactlyOnceWith(
            replaced,
            url,
            mediaStorageBytes,
          );
          expect(result).toEqual({
            outcome: ACTION_OUTCOME.REFUSED,
            reason: UPLOAD_REFUSAL.STORAGE_FULL,
          });
          expect(del).toHaveBeenCalledExactlyOnceWith(url, {
            token: MOCK_BLOB_TOKEN,
          });
          expect(revalidateAssetUsers).not.toHaveBeenCalled();
        });

        it('keeps both files, tells the site and logs when the storage recheck fails', async () => {
          takeBackReplacedFileMock.mockRejectedValue(
            new Error(MOCK_MEDIA_SAVE_ERROR_MESSAGE),
          );

          const result = await replaceWith(url);

          expect(result).toEqual({
            outcome: ACTION_OUTCOME.SUCCESS,
            asset: { id: replaced.id, url },
          });
          expect(del).not.toHaveBeenCalled();
          expect(revalidateAssetUsers).toHaveBeenCalledExactlyOnceWith(
            MOCK_TENANT_ID,
            replaced.id,
          );
          expect(
            vi.mocked(logger).error.mock.calls.map(([event]) => event),
          ).toEqual([MEDIA_LOG.REPLACE_LIMIT_RECHECK_FAILED]);
        });
      });
    });
  });

  it('passes on the failure of the sign-in gate', async () => {
    vi.mocked(requireTenantMembership).mockRejectedValueOnce(
      new Error(NEXT_NAVIGATION_ERROR.NEXT_REDIRECT),
    );

    await expect(recordUpload(mockMediaHeadResult().url)).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_REDIRECT,
    );
  });

  it('refuses when uploads are not configured', async () => {
    Object.assign(mockedEnv, { BLOB_READ_WRITE_TOKEN: undefined });

    const result = await recordUpload(mockMediaHeadResult().url);

    expect(result).toEqual({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.UPLOADS_NOT_CONFIGURED,
    });
  });
});
