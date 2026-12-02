import { CONTENT_EDITOR_LOG } from '@platform/constants/content-editor';
import {
  MOCK_DOCUMENT_ID,
  mockPublishedCopy,
} from '@platform/testing/content/fixtures';
import {
  MOCK_REVALIDATE_SECRET,
  MOCK_WEB_APP_URL,
} from '@platform/testing/env/fixtures';
import { mockedEnv } from '@platform/testing/env/mocked-env';
import { MOCK_TENANT_ID } from '@platform/testing/tenants/fixtures';
import { stubWebRevalidateFetch } from '@platform/testing/web-revalidate/stub-web-revalidate-fetch';
import { logger } from '@platform/utils/logger/logger';
import {
  HTTP_METHOD,
  HTTP_STATUS,
  MEDIA_TYPE,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';

import { revalidateContent } from './revalidate-content';

vi.mock('@platform/utils/env/env');

const MOCK_REMOVAL = {
  tenantId: MOCK_TENANT_ID,
  operation: SANITY_WEBHOOK_OPERATION.DELETE,
  before: mockPublishedCopy(),
  after: null,
};

describe(revalidateContent, () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POSTs the change with the bearer secret to the content revalidate route', async () => {
    await revalidateContent(MOCK_REMOVAL);

    const [url, requestInit] = fetchMock.mock.calls[0] ?? [];
    const { signal, ...init } = requestInit ?? {};

    expect(url).toEqual(new URL(`${MOCK_WEB_APP_URL}/api/revalidate-content`));
    expect(init).toEqual({
      method: HTTP_METHOD.POST,
      headers: {
        Authorization: `Bearer ${MOCK_REVALIDATE_SECRET}`,
        'Content-Type': MEDIA_TYPE.JSON,
      },
      body: JSON.stringify(MOCK_REMOVAL),
    });
    expect(signal).toBeInstanceOf(AbortSignal);
  });

  it('logs the tenant and document but does not throw when the site refuses', async () => {
    fetchMock.mockResolvedValue(
      new Response(null, { status: HTTP_STATUS.CONFLICT }),
    );

    await expect(revalidateContent(MOCK_REMOVAL)).resolves.toBeUndefined();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.REVALIDATE_FAILED,
      {
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_DOCUMENT_ID,
        responseStatus: HTTP_STATUS.CONFLICT,
      },
    );
  });

  it('logs but does not throw when the site cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(revalidateContent(MOCK_REMOVAL)).resolves.toBeUndefined();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(
      CONTENT_EDITOR_LOG.REVALIDATE_ERROR,
      expect.objectContaining({
        tenantId: MOCK_TENANT_ID,
        documentId: MOCK_DOCUMENT_ID,
      }),
    );
  });

  it('logs and skips the call when the site address is not configured', async () => {
    mockedEnv.WEB_APP_URL = undefined;

    await revalidateContent(MOCK_REMOVAL);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(logger.error).toHaveBeenCalledWith(
      CONTENT_EDITOR_LOG.REVALIDATE_SKIPPED,
    );
  });
});
