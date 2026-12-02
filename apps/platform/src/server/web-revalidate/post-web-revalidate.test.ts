import { faker } from '@faker-js/faker';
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
  REQUEST_HEADER,
} from '@shinefold/config/constants';

import { postWebRevalidate } from './post-web-revalidate';

faker.seed(8532);

vi.mock('@platform/utils/env/env');

const MOCK_PATH = '/api/revalidate-something';
const MOCK_LOG = {
  skipped: 'web_revalidate.skipped',
  failed: 'web_revalidate.failed',
  error: 'web_revalidate.error',
};
const MOCK_CONTEXT = { tenantId: MOCK_TENANT_ID };
const MOCK_NETWORK_ERROR_MESSAGE = faker.lorem.words(2);

const post = () =>
  postWebRevalidate({
    path: MOCK_PATH,
    body: MOCK_CONTEXT,
    log: MOCK_LOG,
    context: MOCK_CONTEXT,
  });

describe(postWebRevalidate, () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    stubWebRevalidateFetch(fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('POSTs the body as JSON with the bearer secret to the path on the web app', async () => {
    await post();

    const [url, requestInit] = fetchMock.mock.calls[0] ?? [];
    const { signal, ...init } = requestInit ?? {};

    expect(url).toEqual(new URL(`${MOCK_WEB_APP_URL}${MOCK_PATH}`));
    expect(init).toEqual({
      method: HTTP_METHOD.POST,
      headers: {
        Authorization: `Bearer ${MOCK_REVALIDATE_SECRET}`,
        [REQUEST_HEADER.CONTENT_TYPE]: MEDIA_TYPE.JSON,
      },
      body: JSON.stringify(MOCK_CONTEXT),
    });
    expect(signal).toBeInstanceOf(AbortSignal);
  });

  it.each(['WEB_APP_URL', 'SITE_CONFIG_REVALIDATE_SECRET'] as const)(
    'logs and skips the call when %s is not configured',
    async (missingKey) => {
      mockedEnv[missingKey] = undefined;

      await post();

      expect(fetchMock).not.toHaveBeenCalled();
      expect(logger.error).toHaveBeenCalledExactlyOnceWith(MOCK_LOG.skipped);
    },
  );

  it('logs the context and status but does not throw when the response is not ok', async () => {
    fetchMock.mockResolvedValue(
      new Response(null, { status: HTTP_STATUS.UNAUTHORIZED }),
    );

    await expect(post()).resolves.toBeUndefined();

    expect(logger.error).toHaveBeenCalledExactlyOnceWith(MOCK_LOG.failed, {
      ...MOCK_CONTEXT,
      responseStatus: HTTP_STATUS.UNAUTHORIZED,
    });
  });

  it.each([
    {
      cause: 'a network failure',
      error: new Error(MOCK_NETWORK_ERROR_MESSAGE),
    },
    {
      cause: 'a timeout',
      error: new DOMException('The signal timed out', 'TimeoutError'),
    },
  ])(
    'logs the context but does not throw when fetch rejects with $cause',
    async ({ error }) => {
      fetchMock.mockRejectedValue(error);

      await expect(post()).resolves.toBeUndefined();

      expect(logger.error).toHaveBeenCalledExactlyOnceWith(
        MOCK_LOG.error,
        expect.objectContaining({ ...MOCK_CONTEXT, errorName: error.name }),
      );
    },
  );
});
