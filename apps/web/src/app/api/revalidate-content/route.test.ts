import { faker } from '@faker-js/faker';
import {
  HTTP_METHOD,
  HTTP_STATUS,
  LOCALE_ISO_CODES,
  SANITY_WEBHOOK_OPERATION,
} from '@shinefold/config/constants';
import { MOCK_POSTGRES_CONTENT_STORE } from '@shinefold/db/testing/tenants/content-store';
import { mockStoreTenant } from '@shinefold/service/testing/store/fixtures';
import { okResult } from '@shinefold/utils';
import {
  EXPIRE_NOW,
  LANDING_ROUTE_PURGE_ARGS,
  MALFORMED_BODY_MESSAGE,
  REVALIDATE_LOG,
  SECRET_MISSING_MESSAGE,
  SECRET_REFUSED_MESSAGE,
} from '@web/constants/revalidate';
import type * as DeriveRevalidatePathsModule from '@web/server/revalidate/derive-revalidate-paths/derive-revalidate-paths';
import { POST_TYPE } from '@web/server/revalidate/derive-revalidate-paths/derive-revalidate-paths';
import { withScopedTags } from '@web/testing/server/revalidate/scoped-tags';
import {
  MOCK_TENANT_ID,
  mockTenant,
} from '@web/testing/shared/tenant/fixtures';
import { logger } from '@web/utils/logger/logger';
import { getRevalidateTagsForType } from '@web/utils/revalidate-tags';
import { revalidatePath, revalidateTag } from 'next/cache';

import { POST } from './route';

faker.seed(8360);

const {
  getTenantByIdMock,
  deriveRevalidatePathsMock,
  resolveReferencingModuleTagsMock,
  recordTenantActivityMock,
  toTenantContentContextMock,
  runPostSideEffectsMock,
  envMock,
} = vi.hoisted(() => ({
  getTenantByIdMock: vi.fn(),
  deriveRevalidatePathsMock: vi.fn(),
  resolveReferencingModuleTagsMock: vi.fn(),
  recordTenantActivityMock: vi.fn(),
  toTenantContentContextMock: vi.fn(),
  runPostSideEffectsMock: vi.fn(),
  envMock: {} as { SITE_CONFIG_REVALIDATE_SECRET?: string },
}));

vi.mock(
  'next/cache',
  () => import('@web/testing/server/next-cache/revalidating-next-cache'),
);

const revalidateTagMock = vi.mocked(revalidateTag);
const revalidatePathMock = vi.mocked(revalidatePath);

vi.mock('@web/utils/env/env', () => ({ env: envMock }));

vi.mock('@shinefold/db', () => ({
  queries: { tenants: { getTenantById: getTenantByIdMock } },
}));

vi.mock(
  '@web/server/content-store/to-tenant-content-context/to-tenant-content-context',
  () => ({ toTenantContentContext: toTenantContentContextMock }),
);

vi.mock(
  '@web/server/revalidate/derive-revalidate-paths/derive-revalidate-paths',
  async (importActual) => ({
    ...(await importActual<typeof DeriveRevalidatePathsModule>()),
    deriveRevalidatePaths: deriveRevalidatePathsMock,
  }),
);

vi.mock(
  '@web/server/revalidate/resolve-referencing-module-tags/resolve-referencing-module-tags',
  () => ({ resolveReferencingModuleTags: resolveReferencingModuleTagsMock }),
);

vi.mock(
  '@web/server/revalidate/record-tenant-activity/record-tenant-activity',
  () => ({ recordTenantActivity: recordTenantActivityMock }),
);

vi.mock(
  '@web/server/revalidate/run-post-side-effects/run-post-side-effects',
  () => ({ runPostSideEffects: runPostSideEffectsMock }),
);

const REDIRECT_DOCUMENT_TYPE = 'redirect';

const MOCK_SECRET = faker.string.alphanumeric(32);
const MOCK_URL = faker.internet.url();
const MOCK_NOW = faker.date.recent();
const MOCK_POST_ID = faker.string.uuid();
const MOCK_REDIRECT_ID = faker.string.uuid();
const [MOCK_SLUG, MOCK_PREVIOUS_SLUG] = faker.helpers.uniqueArray(
  () => faker.lorem.slug(),
  2,
) as [string, string];
const MOCK_POST_PATH = `/${MOCK_TENANT_ID}/${MOCK_SLUG}`;
const MOCK_MODULE_TAG = `module:${faker.string.uuid()}`;
const MOCK_REDIRECT_SOURCE = `/${faker.lorem.slug()}`;
const MOCK_BOOKMARKS_REMOVED = faker.number.int({ min: 2, max: 9 });

const MOCK_STORE_TENANT = mockTenant(MOCK_POSTGRES_CONTENT_STORE);

const MOCK_STORE_CONTEXT = mockStoreTenant({}, { tenantId: MOCK_TENANT_ID });

const mockPostCopy = (slug: string) => ({
  _id: MOCK_POST_ID,
  _type: POST_TYPE,
  slug: { current: slug },
});

const MOCK_REPUBLISH_BODY = {
  tenantId: MOCK_TENANT_ID,
  operation: SANITY_WEBHOOK_OPERATION.UPDATE,
  before: mockPostCopy(MOCK_PREVIOUS_SLUG),
  after: mockPostCopy(MOCK_SLUG),
};

const POST_TAGS = [
  ...getRevalidateTagsForType(POST_TYPE, MOCK_POST_ID),
  MOCK_MODULE_TAG,
];

const makeRequest = (
  body: unknown,
  authorization = `Bearer ${MOCK_SECRET}`,
): Request =>
  new Request(MOCK_URL, {
    method: HTTP_METHOD.POST,
    headers: { authorization },
    body: JSON.stringify(body),
  });

const expectNothingPurged = () => {
  expect(revalidateTagMock).not.toHaveBeenCalled();
  expect(revalidatePathMock).not.toHaveBeenCalled();
};

describe(POST, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(MOCK_NOW);
    envMock.SITE_CONFIG_REVALIDATE_SECRET = MOCK_SECRET;
    getTenantByIdMock.mockResolvedValue(MOCK_STORE_TENANT);
    toTenantContentContextMock.mockReturnValue(MOCK_STORE_CONTEXT);
    deriveRevalidatePathsMock.mockResolvedValue(okResult([MOCK_POST_PATH]));
    resolveReferencingModuleTagsMock.mockResolvedValue([MOCK_MODULE_TAG]);
    runPostSideEffectsMock.mockResolvedValue(MOCK_BOOKMARKS_REMOVED);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('for a store tenant', () => {
    let response: Response;

    beforeEach(async () => {
      response = await POST(makeRequest(MOCK_REPUBLISH_BODY));
    });

    it('purges the document and the modules embedding it under the tenant scope', async () => {
      expect(response.status).toBe(HTTP_STATUS.OK);
      expect(await response.json()).toEqual({
        revalidated: withScopedTags(POST_TAGS, MOCK_TENANT_ID),
        pathPurged: true,
        type: POST_TYPE,
        id: MOCK_POST_ID,
        bookmarksRemoved: MOCK_BOOKMARKS_REMOVED,
      });
      expect(revalidateTagMock.mock.calls).toEqual(
        withScopedTags(POST_TAGS, MOCK_TENANT_ID).map((tag) => [
          tag,
          EXPIRE_NOW,
        ]),
      );
    });

    it("looks the embedding modules up in the tenant's store", () => {
      expect(resolveReferencingModuleTagsMock).toHaveBeenCalledWith({
        type: POST_TYPE,
        id: MOCK_POST_ID,
        tenantId: MOCK_TENANT_ID,
        tenant: MOCK_STORE_CONTEXT,
      });
    });

    it('purges the paths derived from both the old and the new slug', () => {
      expect(deriveRevalidatePathsMock).toHaveBeenCalledWith({
        type: POST_TYPE,
        id: MOCK_POST_ID,
        slug: MOCK_SLUG,
        previousSlug: MOCK_PREVIOUS_SLUG,
        operation: SANITY_WEBHOOK_OPERATION.UPDATE,
        redirect: {},
        tenantId: MOCK_TENANT_ID,
        tenant: MOCK_STORE_CONTEXT,
      });
      expect(revalidatePathMock).toHaveBeenCalledWith(MOCK_POST_PATH);
    });

    it("runs the post publish side effects with the tenant's store context", () => {
      expect(runPostSideEffectsMock).toHaveBeenCalledWith({
        operation: SANITY_WEBHOOK_OPERATION.UPDATE,
        type: POST_TYPE,
        id: MOCK_POST_ID,
        tenantId: MOCK_TENANT_ID,
        tenant: MOCK_STORE_CONTEXT,
      });
    });

    it("records the tenant's activity", () => {
      expect(recordTenantActivityMock).toHaveBeenCalledWith(
        MOCK_TENANT_ID,
        MOCK_NOW,
      );
    });
  });

  it('purges the landing route when a prefix redirect changes', async () => {
    const redirect = {
      _id: MOCK_REDIRECT_ID,
      _type: REDIRECT_DOCUMENT_TYPE,
      source: MOCK_REDIRECT_SOURCE,
      language: LOCALE_ISO_CODES.EN,
      isPrefix: true,
    };

    await POST(
      makeRequest({
        tenantId: MOCK_TENANT_ID,
        operation: SANITY_WEBHOOK_OPERATION.CREATE,
        before: null,
        after: redirect,
      }),
    );

    expect(revalidatePathMock).toHaveBeenCalledWith(
      ...LANDING_ROUTE_PURGE_ARGS,
    );
  });

  it('answers unauthorised and purges nothing without the right bearer secret', async () => {
    const response = await POST(
      makeRequest(
        MOCK_REPUBLISH_BODY,
        `Bearer ${faker.string.alphanumeric(32)}`,
      ),
    );

    expect(response.status).toBe(HTTP_STATUS.UNAUTHORIZED);
    expect(await response.json()).toEqual({ message: SECRET_REFUSED_MESSAGE });
    expect(getTenantByIdMock).not.toHaveBeenCalled();
    expectNothingPurged();
  });

  it.each([
    {
      case: 'an unknown operation',
      body: { ...MOCK_REPUBLISH_BODY, operation: faker.lorem.word() },
    },
    {
      case: 'a tenant id that is not a uuid',
      body: { ...MOCK_REPUBLISH_BODY, tenantId: faker.lorem.word() },
    },
    {
      case: 'neither published copy',
      body: { ...MOCK_REPUBLISH_BODY, before: null, after: null },
    },
    {
      case: 'a copy without a type',
      body: { ...MOCK_REPUBLISH_BODY, after: { _id: MOCK_POST_ID } },
    },
  ])('answers bad request and purges nothing for $case', async ({ body }) => {
    const response = await POST(makeRequest(body));

    expect(response.status).toBe(HTTP_STATUS.BAD_REQUEST);
    expect(await response.json()).toEqual({ message: MALFORMED_BODY_MESSAGE });
    expectNothingPurged();
  });

  it('ignores an archived tenant and purges nothing', async () => {
    getTenantByIdMock.mockResolvedValue(undefined);

    const response = await POST(makeRequest(MOCK_REPUBLISH_BODY));

    expect(response.status).toBe(HTTP_STATUS.OK);
    expect(recordTenantActivityMock).not.toHaveBeenCalled();
    expectNothingPurged();
  });

  it('refuses a tenant on Sanity, leaving its webhook to purge', async () => {
    getTenantByIdMock.mockResolvedValue(mockTenant());

    const response = await POST(makeRequest(MOCK_REPUBLISH_BODY));

    expect(response.status).toBe(HTTP_STATUS.CONFLICT);
    expect(runPostSideEffectsMock).not.toHaveBeenCalled();
    expect(logger.warn).toHaveBeenCalledWith(
      REVALIDATE_LOG.CONTENT_SANITY_TENANT_REFUSED,
      { tenantId: MOCK_TENANT_ID },
    );
    expect(recordTenantActivityMock).not.toHaveBeenCalled();
    expectNothingPurged();
  });

  it('fails, logs and purges nothing when the secret is not configured', async () => {
    envMock.SITE_CONFIG_REVALIDATE_SECRET = undefined;

    const response = await POST(makeRequest(MOCK_REPUBLISH_BODY));

    expect(response.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(await response.json()).toEqual({ message: SECRET_MISSING_MESSAGE });
    expect(logger.error).toHaveBeenCalledWith(
      REVALIDATE_LOG.CONTENT_SECRET_MISSING,
    );
    expectNothingPurged();
  });
});
