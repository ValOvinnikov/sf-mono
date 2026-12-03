import { faker } from '@faker-js/faker';
import { HTTP_STATUS, LOCALE_ISO_CODES } from '@shinefold/config/constants';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { errorResult, okResult } from '@shinefold/utils';
import { GENERATE_SKIM_LOG } from '@web/constants/generate-skim';
import { toTenantContentContext } from '@web/server/content-store/to-tenant-content-context/to-tenant-content-context';
import { generatePostSkim } from '@web/server/skim/generate-post-skim/generate-post-skim';
import { resolveTenantById } from '@web/server/tenant/resolve-tenant/resolve-tenant';
import { toTenantWriteContext } from '@web/server/tenant/tenant-sanity-context/tenant-sanity-context';
import {
  mockBearerRequest,
  toBearerAuthorization,
} from '@web/testing/server/bearer-secret/fixtures';
import {
  getPostPublishedAtMock,
  hasPostTakeawaysMock,
} from '@web/testing/server/skim/skim-service';
import { MOCK_ERROR } from '@web/testing/shared/error/fixtures';
import {
  MOCK_TENANT_ID,
  MOCK_TENANT_SANITY_CONTEXT,
  MOCK_TENANT_STORE_CONTEXT,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';

import { POST } from './route';

const { envMock } = vi.hoisted(() => ({
  envMock: {} as {
    SITE_CONFIG_REVALIDATE_SECRET?: string;
    ANTHROPIC_API_KEY?: string;
  },
}));

vi.mock(
  '@shinefold/db',
  () => import('@web/testing/server/tenant/tenant-resolution-db'),
);

vi.mock(
  '@shinefold/service',
  () => import('@web/testing/server/skim/skim-service'),
);

vi.mock(
  '@web/server/content-store/to-tenant-content-context/to-tenant-content-context',
);
vi.mock('@web/server/skim/generate-post-skim/generate-post-skim');
vi.mock('@web/server/tenant/resolve-tenant/resolve-tenant');
vi.mock('@web/server/tenant/tenant-sanity-context/tenant-sanity-context');
vi.mock('@web/utils/env/env', () => ({ env: envMock }));

faker.seed(8496);

const MOCK_URL = faker.internet.url();
const MOCK_SECRET = faker.string.alphanumeric(32);
const MOCK_API_KEY = faker.string.alphanumeric(16);
const MOCK_NOW = faker.date.recent();
const MOCK_POST_ID = faker.string.uuid();
const MOCK_PUBLISHED_AT = faker.date
  .recent({ refDate: MOCK_NOW })
  .toISOString();
const MOCK_SCHEDULED_AT = faker.date.soon({ refDate: MOCK_NOW }).toISOString();
const MOCK_TAKEAWAY_COUNT = faker.number.int({ min: 3, max: 7 });
const MOCK_REFUSAL_MESSAGE = faker.lorem.sentence();
const MOCK_TENANT = mockTenant(MOCK_POSTGRES_CONTENT_STORE);
const MOCK_READ_TENANT = {
  ...MOCK_TENANT_STORE_CONTEXT,
  defaultLocale: LOCALE_ISO_CODES.EN,
};
const MOCK_SANITY_READ_TENANT = {
  ...MOCK_TENANT_SANITY_CONTEXT,
  defaultLocale: LOCALE_ISO_CODES.EN,
};
const MOCK_WRITE_CONTEXT = {
  tenant: MOCK_TENANT_STORE_CONTEXT,
  tenantId: MOCK_TENANT_ID,
  isActive: true,
};
const MOCK_BODY = { tenantId: MOCK_TENANT_ID, postId: MOCK_POST_ID };
const MOCK_LOG_CONTEXT = { tenantId: MOCK_TENANT_ID, postId: MOCK_POST_ID };

const regenerate = (
  body: unknown = MOCK_BODY,
  authorization = toBearerAuthorization(MOCK_SECRET),
) =>
  POST(
    mockBearerRequest({
      url: MOCK_URL,
      authorization,
      body: JSON.stringify(body),
    }),
  );

const expectNothingGenerated = () => {
  expect(generatePostSkim).not.toHaveBeenCalled();
};

describe(POST, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(MOCK_NOW);
    envMock.SITE_CONFIG_REVALIDATE_SECRET = MOCK_SECRET;
    envMock.ANTHROPIC_API_KEY = MOCK_API_KEY;
    vi.mocked(resolveTenantById).mockResolvedValue(MOCK_TENANT);
    vi.mocked(toTenantContentContext).mockReturnValue(MOCK_READ_TENANT);
    vi.mocked(toTenantWriteContext).mockReturnValue(MOCK_WRITE_CONTEXT);
    getPostPublishedAtMock.mockResolvedValue(okResult(MOCK_PUBLISHED_AT));
    vi.mocked(generatePostSkim).mockResolvedValue({
      isGenerated: true,
      count: MOCK_TAKEAWAY_COUNT,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("generates a live post's summary with the tenant's store contexts", async () => {
    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.OK);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      count: MOCK_TAKEAWAY_COUNT,
    });
    expect(resolveTenantById).toHaveBeenCalledWith(MOCK_TENANT_ID);
    expect(toTenantContentContext).toHaveBeenCalledWith(MOCK_TENANT, false);
    expect(getPostPublishedAtMock).toHaveBeenCalledWith(
      MOCK_POST_ID,
      MOCK_READ_TENANT,
    );
    expect(generatePostSkim).toHaveBeenCalledWith({
      postId: MOCK_POST_ID,
      apiKey: MOCK_API_KEY,
      readTenant: MOCK_READ_TENANT,
      writeContext: MOCK_WRITE_CONTEXT,
    });
  });

  it('generates whatever summary the post already has', async () => {
    hasPostTakeawaysMock.mockResolvedValue(okResult(true));

    await regenerate();

    expect(hasPostTakeawaysMock).not.toHaveBeenCalled();
    expect(generatePostSkim).toHaveBeenCalledOnce();
  });

  it.each([
    { case: 'a used allowance', status: HTTP_STATUS.FORBIDDEN },
    { case: 'a failed generation', status: HTTP_STATUS.UNPROCESSABLE_ENTITY },
    { case: 'a failed save', status: HTTP_STATUS.INTERNAL_SERVER_ERROR },
  ])("relays the pipeline's refusal for $case", async ({ status }) => {
    vi.mocked(generatePostSkim).mockResolvedValue({
      isGenerated: false,
      message: MOCK_REFUSAL_MESSAGE,
      status,
    });

    const response = await regenerate();

    expect(response.status).toBe(status);
    await expect(response.json()).resolves.toEqual({
      message: MOCK_REFUSAL_MESSAGE,
    });
  });

  it.each([
    { case: 'has no published copy', publishedAt: undefined },
    { case: 'is scheduled for later', publishedAt: MOCK_SCHEDULED_AT },
  ])(
    'answers 409 and spends nothing when the post $case',
    async ({ publishedAt }) => {
      getPostPublishedAtMock.mockResolvedValue(okResult(publishedAt));

      const response = await regenerate();

      expect(response.status).toBe(HTTP_STATUS.CONFLICT);
      expectNothingGenerated();
    },
  );

  it('logs and answers 500 when the publish date cannot be read', async () => {
    getPostPublishedAtMock.mockResolvedValue(errorResult(MOCK_ERROR));

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.PUBLISHED_AT_LOOKUP_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
    expectNothingGenerated();
  });

  it('logs and answers 500 when the secret is not configured', async () => {
    envMock.SITE_CONFIG_REVALIDATE_SECRET = undefined;

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.REGENERATE_SECRET_MISSING,
    );
    expectNothingGenerated();
  });

  it.each([
    {
      case: 'a wrong bearer',
      authorization: toBearerAuthorization(faker.string.alphanumeric(32)),
    },
    { case: 'the bare secret', authorization: MOCK_SECRET },
  ])('answers 401 for $case', async ({ authorization }) => {
    const response = await regenerate(MOCK_BODY, authorization);

    expect(response.status).toBe(HTTP_STATUS.UNAUTHORIZED);
    expect(resolveTenantById).not.toHaveBeenCalled();
  });

  it('answers 401 without an authorization header', async () => {
    const response = await POST(
      mockBearerRequest({
        url: MOCK_URL,
        authorization: undefined,
        body: JSON.stringify(MOCK_BODY),
      }),
    );

    expect(response.status).toBe(HTTP_STATUS.UNAUTHORIZED);
  });

  it.each([
    { case: 'no post id', body: { tenantId: MOCK_TENANT_ID } },
    {
      case: 'a tenant id that is not a uuid',
      body: { ...MOCK_BODY, tenantId: faker.lorem.word() },
    },
    { case: 'a body that is not an object', body: faker.lorem.word() },
  ])('answers 400 for $case', async ({ body }) => {
    const response = await regenerate(body);

    expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
    expect(resolveTenantById).not.toHaveBeenCalled();
  });

  it('logs and answers 404 for a tenant that is unknown or no longer servable', async () => {
    vi.mocked(resolveTenantById).mockResolvedValue(undefined);

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.NOT_FOUND);
    expect(logger.warn).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.TENANT_NOT_SERVABLE,
      MOCK_LOG_CONTEXT,
    );
    expectNothingGenerated();
  });

  it('logs and answers 500 when resolving the tenant throws', async () => {
    vi.mocked(resolveTenantById).mockRejectedValue(MOCK_ERROR);

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(logger.error).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.TENANT_RESOLVE_FAILED,
      { ...MOCK_LOG_CONTEXT, error: MOCK_ERROR },
    );
  });

  it.each([
    { case: 'with read credentials', context: MOCK_SANITY_READ_TENANT },
    { case: 'without read credentials', context: undefined },
  ])('logs and answers 409 for a Sanity tenant $case', async ({ context }) => {
    const sanityTenant = mockTenant();
    vi.mocked(resolveTenantById).mockResolvedValue(sanityTenant);
    vi.mocked(toTenantContentContext).mockReturnValue(context);

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.CONFLICT);
    expect(logger.warn).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.CONTENT_SOURCE_MISMATCH,
      { ...MOCK_LOG_CONTEXT, contentSource: sanityTenant.contentSource },
    );
    expect(getPostPublishedAtMock).not.toHaveBeenCalled();
    expectNothingGenerated();
  });

  it('logs and answers 503 when no Anthropic key is configured', async () => {
    envMock.ANTHROPIC_API_KEY = undefined;

    const response = await regenerate();

    expect(response.status).toBe(HTTP_STATUS.SERVICE_UNAVAILABLE);
    expect(logger.error).toHaveBeenCalledWith(
      GENERATE_SKIM_LOG.CONFIG_MISSING,
      MOCK_LOG_CONTEXT,
    );
    expect(getPostPublishedAtMock).not.toHaveBeenCalled();
    expectNothingGenerated();
  });
});
