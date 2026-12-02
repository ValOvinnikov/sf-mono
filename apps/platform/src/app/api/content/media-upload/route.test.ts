import {
  ACCEPTED_MEDIA_TYPES,
  BLOB_UPLOAD_EVENT,
} from '@platform/constants/media';
import { UPLOAD_REFUSAL } from '@platform/constants/upload';
import { requireTenantMembership } from '@platform/server/auth/require-tenant-membership';
import { MOCK_PLATFORM_ORIGIN } from '@platform/testing/auth/fixtures';
import { MOCK_BLOB_TOKEN } from '@platform/testing/blob/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import {
  MOCK_MEDIA_FILENAME,
  mockContentEditorContext,
} from '@platform/testing/media/fixtures';
import {
  mockMembership,
  mockMembershipContext,
} from '@platform/testing/memberships/fixtures';
import {
  MOCK_ARCHIVED_AT,
  MOCK_TENANT_ID,
} from '@platform/testing/tenants/fixtures';
import { formatMegabytes } from '@platform/utils/format-megabytes/format-megabytes';
import { mediaBlobPathname } from '@platform/utils/media-blob-path/media-blob-path';
import { serializeMediaUploadPayload } from '@platform/utils/media-upload-payload/media-upload-payload';
import { adminRoutes } from '@platform/utils/routes/routes';
import {
  ACTION_OUTCOME,
  HTTP_STATUS,
  NEXT_NAVIGATION_ERROR,
} from '@shinefold/config';
import { HTTP_METHOD } from '@shinefold/config/constants';
import { CONTENT_SOURCE, MEMBERSHIP_ROLE } from '@shinefold/db/constants';
import { handleUpload } from '@vercel/blob/client';

import { POST } from './route';

const { sumStorageBytesMock } = vi.hoisted(() => ({
  sumStorageBytesMock: vi.fn(),
}));

vi.mock('@platform/server/auth/require-tenant-membership');
vi.mock('@platform/server/auth/resolve-dashboard-tenant');
vi.mock('@platform/utils/env/env');
vi.mock('@shinefold/db', () => ({
  queries: {
    contentAssets: { sumContentAssetStorageBytes: sumStorageBytesMock },
  },
}));
vi.mock('@vercel/blob/client', () => ({ handleUpload: vi.fn() }));

const MOCK_CLIENT_TOKEN = {
  type: BLOB_UPLOAD_EVENT.GENERATE_CLIENT_TOKEN,
  clientToken: MOCK_BLOB_TOKEN,
};
const editorContext = mockContentEditorContext();
const { mediaUploadBytes, mediaStorageBytes } =
  editorContext.tenant.entitlements;
const MOCK_PATHNAME = mediaBlobPathname(MOCK_TENANT_ID, MOCK_MEDIA_FILENAME);

const requestToken = ({
  pathname = MOCK_PATHNAME,
  sizeBytes = 1,
  type = BLOB_UPLOAD_EVENT.GENERATE_CLIENT_TOKEN,
}: { pathname?: string; sizeBytes?: number; type?: string } = {}) =>
  POST(
    new Request(new URL(adminRoutes.mediaUpload(), MOCK_PLATFORM_ORIGIN), {
      method: HTTP_METHOD.POST,
      body: JSON.stringify({
        type,
        payload: {
          pathname,
          multipart: false,
          clientPayload: serializeMediaUploadPayload({
            tenantId: MOCK_TENANT_ID,
            sizeBytes,
          }),
        },
      }),
    }),
  );

describe('media upload route', () => {
  beforeEach(() => {
    Object.assign(mockedEnv, { BLOB_READ_WRITE_TOKEN: MOCK_BLOB_TOKEN });
    vi.mocked(requireTenantMembership).mockResolvedValue(editorContext);
    sumStorageBytesMock.mockResolvedValue(0);
    vi.mocked(handleUpload).mockResolvedValue(MOCK_CLIENT_TOKEN);
  });

  it('issues a client token to a content editor', async () => {
    const response = await requestToken();

    expect(response.status).toBe(HTTP_STATUS.OK);
    await expect(response.json()).resolves.toEqual(MOCK_CLIENT_TOKEN);
  });

  it('limits the token to the accepted images and the plan’s upload size', async () => {
    await requestToken();

    const [options] = vi
      .mocked(handleUpload)
      .mock.calls.map(([uploadOptions]) => uploadOptions);
    await expect(
      options?.onBeforeGenerateToken(MOCK_PATHNAME, null, false),
    ).resolves.toEqual({
      allowedContentTypes: [...ACCEPTED_MEDIA_TYPES],
      maximumSizeInBytes: mediaUploadBytes,
      addRandomSuffix: true,
    });
  });

  it.each([
    {
      scenario: 'over the per-upload limit',
      sizeBytes: mediaUploadBytes + 1,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.FILE_TOO_LARGE,
        values: { limit: formatMegabytes(mediaUploadBytes) },
      },
    },
    {
      scenario: 'over the storage left',
      sizeBytes: 2,
      used: mediaStorageBytes - 1,
      failure: {
        outcome: ACTION_OUTCOME.REFUSED,
        reason: UPLOAD_REFUSAL.STORAGE_FULL,
      },
    },
  ])(
    'refuses a declared size $scenario',
    async ({ sizeBytes, used = 0, failure }) => {
      sumStorageBytesMock.mockResolvedValueOnce(used);

      const response = await requestToken({ sizeBytes });

      expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
      await expect(response.json()).resolves.toEqual(failure);
      expect(handleUpload).not.toHaveBeenCalled();
    },
  );

  it.each([
    {
      scenario: 'a path outside the site’s media folder',
      request: { pathname: MOCK_MEDIA_FILENAME },
    },
    {
      scenario: 'an event other than a token request',
      request: { type: MOCK_MEDIA_FILENAME },
    },
  ])('refuses $scenario', async ({ request }) => {
    const response = await requestToken(request);

    expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
    expect(handleUpload).not.toHaveBeenCalled();
  });

  it.each([
    {
      scenario: 'a reader',
      context: mockMembershipContext(
        editorContext.tenant,
        mockMembership({ role: MEMBERSHIP_ROLE.READER }),
      ),
    },
    {
      scenario: 'a Sanity site',
      context: mockContentEditorContext({
        contentSource: CONTENT_SOURCE.SANITY,
      }),
    },
    {
      scenario: 'an archived site',
      context: mockContentEditorContext({ deprovisionedAt: MOCK_ARCHIVED_AT }),
    },
  ])('404s for $scenario', async ({ context }) => {
    vi.mocked(requireTenantMembership).mockResolvedValueOnce(context);

    await expect(requestToken()).rejects.toThrow(
      NEXT_NAVIGATION_ERROR.NEXT_NOT_FOUND,
    );
    expect(handleUpload).not.toHaveBeenCalled();
  });

  it('refuses when uploads are not configured', async () => {
    Object.assign(mockedEnv, { BLOB_READ_WRITE_TOKEN: undefined });

    const response = await requestToken();

    expect(response.status).toBe(HTTP_STATUS.SERVICE_UNAVAILABLE);
  });
});
