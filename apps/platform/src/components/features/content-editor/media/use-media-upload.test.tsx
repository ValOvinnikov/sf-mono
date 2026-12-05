import {
  MEDIA_UPLOAD_BATCH_FILES,
  MEDIA_UPLOAD_PHASE,
  MEDIA_UPLOADS_IN_FLIGHT,
} from '@platform/constants/media';
import { IMAGE_CONTENT_TYPE, UPLOAD_REFUSAL } from '@platform/constants/upload';
import { recordMediaUploadAction } from '@platform/server/content/media/record-media-upload-action';
import {
  act,
  renderHookWithIntl,
  waitFor,
} from '@platform/testing/custom-render';
import { makeEnTranslator } from '@platform/testing/en-translator';
import { mockMediaHeadResult } from '@platform/testing/media/blob-head';
import { MOCK_MEDIA_FILENAME } from '@platform/testing/media/fixtures';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { formatByteSize } from '@platform/utils/format-byte-size/format-byte-size';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { serializeMediaUploadPayload } from '@platform/utils/media-upload-payload/media-upload-payload';
import { adminRoutes } from '@platform/utils/routes/routes';
import { ACTION_OUTCOME } from '@shinefold/config';
import { upload } from '@vercel/blob/client';

import { useMediaUpload } from './use-media-upload';

vi.mock('@platform/server/content/media/record-media-upload-action', () => ({
  recordMediaUploadAction: vi.fn(),
}));
vi.mock('@vercel/blob/client', () => ({ upload: vi.fn() }));

const MOCK_UPLOAD_LIMIT_BYTES = 1000;
const MOCK_REMAINING_BYTES = 2500;
const MOCK_PROGRESS_PERCENT = 62;
const t = makeEnTranslator('uploadErrors');
const { url: MOCK_UPLOADED_URL, pathname: MOCK_UPLOADED_PATHNAME } =
  mockMediaHeadResult();

const mockImage = (sizeBytes = 1, type: string = IMAGE_CONTENT_TYPE.JPEG) =>
  new File([new Uint8Array(sizeBytes)], MOCK_MEDIA_FILENAME, { type });

const holdUploads = () =>
  vi.mocked(upload).mockReturnValue(new Promise(() => {}));

const onUploaded = vi.fn();

const renderUpload = () =>
  renderHookWithIntl(() =>
    useMediaUpload({
      tenantId: MOCK_TENANT_ID,
      uploadLimitBytes: MOCK_UPLOAD_LIMIT_BYTES,
      remainingBytes: MOCK_REMAINING_BYTES,
      onUploaded,
    }),
  );

type TUploadHook = ReturnType<typeof renderUpload>['result'];

describe(useMediaUpload, () => {
  let result: TUploadHook;

  const uploadFiles = (files: File[]) =>
    act(() => result.current.uploadFiles(files));

  beforeEach(() => {
    vi.mocked(upload).mockImplementation(
      async (_pathname, _body, { onUploadProgress }) => {
        onUploadProgress?.({
          loaded: 1,
          total: 1,
          percentage: MOCK_PROGRESS_PERCENT,
        });
        return {
          url: MOCK_UPLOADED_URL,
          downloadUrl: MOCK_UPLOADED_URL,
          pathname: MOCK_UPLOADED_PATHNAME,
          contentType: IMAGE_CONTENT_TYPE.JPEG,
          contentDisposition: MOCK_MEDIA_FILENAME,
          etag: MOCK_MEDIA_FILENAME,
        };
      },
    );
    vi.mocked(recordMediaUploadAction).mockResolvedValue({
      outcome: ACTION_OUTCOME.SUCCESS,
      asset: { id: MOCK_MEDIA_FILENAME, url: MOCK_UPLOADED_URL },
    });
    ({ result } = renderUpload());
  });

  it('uploads into the site’s media folder through the token route', async () => {
    const file = mockImage();

    uploadFiles([file]);

    await waitFor(() => expect(recordMediaUploadAction).toHaveBeenCalled());
    const { calls } = vi.mocked(upload).mock;
    const [options] = calls.map(([, , uploadOptions]) => uploadOptions);
    expect(calls.map(([pathname, body]) => [pathname, body])).toEqual([
      [mediaBlobPathname(MOCK_TENANT_ID, MOCK_MEDIA_FILENAME), file],
    ]);
    expect(options?.handleUploadUrl).toBe(adminRoutes.mediaUpload());
    expect(options?.clientPayload).toBe(
      serializeMediaUploadPayload({
        tenantId: MOCK_TENANT_ID,
        sizeBytes: file.size,
      }),
    );
  });

  it('records the uploaded file and marks it done', async () => {
    uploadFiles([mockImage()]);

    await waitFor(() =>
      expect(result.current.uploads[0]?.phase).toBe(MEDIA_UPLOAD_PHASE.DONE),
    );
    expect(recordMediaUploadAction).toHaveBeenCalledWith(
      MOCK_TENANT_ID,
      MOCK_UPLOADED_URL,
      MOCK_MEDIA_FILENAME,
      undefined,
    );
    expect(result.current.uploads[0]?.progress).toBe(MOCK_PROGRESS_PERCENT);
    expect(onUploaded).toHaveBeenCalledExactlyOnceWith(MOCK_MEDIA_FILENAME);
  });

  it('drops a dismissed file from the list', () => {
    uploadFiles([mockImage(1, MOCK_MEDIA_FILENAME)]);
    const [refused] = result.current.uploads;

    act(() => result.current.dismiss(refused!.id));

    expect(result.current.uploads).toEqual([]);
  });

  it.each([
    {
      scenario: 'a type that is not an image we accept',
      file: () => mockImage(1, MOCK_MEDIA_FILENAME),
      refusal: () => t('mediaTypeUnsupported'),
      refusalReason: UPLOAD_REFUSAL.MEDIA_TYPE_UNSUPPORTED,
    },
    {
      scenario: 'a file over the per-upload limit',
      file: () => mockImage(MOCK_UPLOAD_LIMIT_BYTES + 1),
      refusal: () =>
        t('fileTooLarge', { limit: formatByteSize(MOCK_UPLOAD_LIMIT_BYTES) }),
      refusalReason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
    },
  ])(
    'refuses $scenario without uploading it',
    async ({ file, refusal, refusalReason }) => {
      uploadFiles([file()]);

      expect(result.current.uploads[0]).toEqual({
        id: result.current.uploads[0]?.id,
        name: MOCK_MEDIA_FILENAME,
        progress: 0,
        phase: MEDIA_UPLOAD_PHASE.REFUSED,
        refusal: refusal(),
        refusalReason,
      });
      expect(upload).not.toHaveBeenCalled();
    },
  );

  it('shows the server’s refusal of an upload', async () => {
    vi.mocked(recordMediaUploadAction).mockResolvedValueOnce({
      outcome: ACTION_OUTCOME.REFUSED,
      reason: UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
    });

    uploadFiles([mockImage()]);

    await waitFor(() =>
      expect(result.current.uploads[0]?.phase).toBe(MEDIA_UPLOAD_PHASE.REFUSED),
    );
    expect(result.current.uploads[0]).toMatchObject({
      refusal: t('uploadNotOurs'),
      refusalReason: UPLOAD_REFUSAL.UPLOAD_NOT_OURS,
    });
  });

  it.each([
    {
      scenario: 'the upload fails',
      arrange: () =>
        vi.mocked(upload).mockRejectedValueOnce(new Error(MOCK_MEDIA_FILENAME)),
    },
    {
      scenario: 'recording fails',
      arrange: () =>
        vi
          .mocked(recordMediaUploadAction)
          .mockResolvedValueOnce({ outcome: ACTION_OUTCOME.SERVER_ERROR }),
    },
  ])('marks the file failed when $scenario', async ({ arrange }) => {
    arrange();

    uploadFiles([mockImage()]);

    await waitFor(() =>
      expect(result.current.uploads[0]?.phase).toBe(MEDIA_UPLOAD_PHASE.FAILED),
    );
  });

  describe('while uploads are in flight', () => {
    beforeEach(() => {
      holdUploads();
    });

    it('refuses the files that would pass the storage left, saying how much is left', () => {
      uploadFiles([
        mockImage(MOCK_UPLOAD_LIMIT_BYTES),
        mockImage(MOCK_UPLOAD_LIMIT_BYTES),
        mockImage(MOCK_UPLOAD_LIMIT_BYTES),
      ]);

      expect(
        result.current.uploads.map(({ refusal, refusalReason }) => ({
          refusal,
          refusalReason,
        })),
      ).toEqual([
        { refusal: undefined, refusalReason: undefined },
        { refusal: undefined, refusalReason: undefined },
        {
          refusal: t('notEnoughStorage', {
            left: formatByteSize(
              MOCK_REMAINING_BYTES - 2 * MOCK_UPLOAD_LIMIT_BYTES,
            ),
          }),
          refusalReason: UPLOAD_REFUSAL.NOT_ENOUGH_STORAGE,
        },
      ]);
    });

    it('uploads at most three files at a time', () => {
      uploadFiles(
        Array.from({ length: MEDIA_UPLOADS_IN_FLIGHT + 1 }, () => mockImage()),
      );

      expect(upload).toHaveBeenCalledTimes(MEDIA_UPLOADS_IN_FLIGHT);
    });

    it('takes at most twenty files from one drop', () => {
      uploadFiles(
        Array.from({ length: MEDIA_UPLOAD_BATCH_FILES + 1 }, () =>
          mockImage(0, MOCK_MEDIA_FILENAME),
        ),
      );

      expect(result.current.uploads).toHaveLength(MEDIA_UPLOAD_BATCH_FILES);
    });
  });
});
