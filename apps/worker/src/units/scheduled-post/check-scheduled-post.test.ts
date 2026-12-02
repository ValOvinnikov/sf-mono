import {
  getTenantById,
  toTenantSanityCredentials,
} from '@shinefold/db/queries/tenants';
import { SCHEDULED_POST_STATE } from '@worker/constants/scheduled-post';
import { SCHEDULED_POST_RECHECK_MS } from '@worker/constants/workflow';
import { MOCK_ONE_HOUR_MS } from '@worker/testing/clock/frozen-clock';
import { MOCK_POST_ID } from '@worker/testing/post/fixtures';
import {
  MOCK_LATER_PUBLISHED_AT,
  MOCK_PUBLISHED_AT,
} from '@worker/testing/scheduled-post/fixtures';
import {
  MOCK_SANITY_CREDENTIALS,
  MOCK_TENANT_ID,
  mockPostgresTenant,
  mockProvisionedTenant,
} from '@worker/testing/tenant/fixtures';
import {
  readPostPublishedAt,
  readStorePostPublishedAt,
} from '@worker/utils/scheduled-post/read-post-published-at';

import { checkScheduledPost } from './check-scheduled-post';

vi.mock('@shinefold/db/queries/tenants');
vi.mock('@worker/utils/scheduled-post/read-post-published-at');

const MOCK_PUBLISH_MS = Date.parse(MOCK_PUBLISHED_AT);
const STALE = { state: SCHEDULED_POST_STATE.STALE };

function runCheck() {
  return checkScheduledPost(MOCK_TENANT_ID, MOCK_POST_ID, MOCK_PUBLISHED_AT);
}

function atTime(ms: number) {
  vi.useFakeTimers({ now: ms, toFake: ['Date'] });
}

describe(checkScheduledPost, () => {
  beforeEach(() => {
    atTime(MOCK_PUBLISH_MS - MOCK_ONE_HOUR_MS);
    vi.mocked(getTenantById).mockResolvedValue(mockProvisionedTenant());
    vi.mocked(toTenantSanityCredentials).mockReturnValue(
      MOCK_SANITY_CREDENTIALS,
    );
    vi.mocked(readPostPublishedAt).mockResolvedValue(MOCK_PUBLISHED_AT);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('waits until the publish time', async () => {
    await expect(runCheck()).resolves.toEqual({
      state: SCHEDULED_POST_STATE.SCHEDULED,
      waitMs: MOCK_ONE_HOUR_MS,
    });
    expect(readPostPublishedAt).toHaveBeenCalledWith(
      MOCK_SANITY_CREDENTIALS,
      MOCK_POST_ID,
    );
  });

  it('wakes at least daily to re-read a post dated further out', async () => {
    atTime(MOCK_PUBLISH_MS - 3 * SCHEDULED_POST_RECHECK_MS);

    await expect(runCheck()).resolves.toEqual({
      state: SCHEDULED_POST_STATE.SCHEDULED,
      waitMs: SCHEDULED_POST_RECHECK_MS,
    });
  });

  it('is due once the publish time has passed', async () => {
    atTime(MOCK_PUBLISH_MS);

    await expect(runCheck()).resolves.toEqual({
      state: SCHEDULED_POST_STATE.DUE,
    });
  });

  it('reports the new date when the post was rescheduled', async () => {
    vi.mocked(readPostPublishedAt).mockResolvedValue(MOCK_LATER_PUBLISHED_AT);

    await expect(runCheck()).resolves.toEqual({
      state: SCHEDULED_POST_STATE.REDATED,
      publishedAt: MOCK_LATER_PUBLISHED_AT,
    });
  });

  it.each([
    ['was unpublished or deleted', undefined],
    ['carries a date that cannot be read', 'not-a-date'],
  ])('is stale when the post %s', async (_label, currentPublishedAt) => {
    vi.mocked(readPostPublishedAt).mockResolvedValue(currentPublishedAt);

    await expect(runCheck()).resolves.toEqual(STALE);
  });

  it.each([
    [
      'no longer exists',
      () => vi.mocked(getTenantById).mockResolvedValue(undefined),
    ],
    [
      'has no Sanity credentials',
      () => vi.mocked(toTenantSanityCredentials).mockReturnValue(undefined),
    ],
  ])('is stale when the tenant %s', async (_label, arrange) => {
    arrange();

    await expect(runCheck()).resolves.toEqual(STALE);
    expect(readPostPublishedAt).not.toHaveBeenCalled();
  });

  describe('for a tenant on the content store', () => {
    beforeEach(() => {
      vi.mocked(getTenantById).mockResolvedValue(mockPostgresTenant());
      vi.mocked(readStorePostPublishedAt).mockResolvedValue(MOCK_PUBLISHED_AT);
    });

    it('reads the post’s date from the store', async () => {
      await expect(runCheck()).resolves.toEqual({
        state: SCHEDULED_POST_STATE.SCHEDULED,
        waitMs: MOCK_ONE_HOUR_MS,
      });
      expect(readStorePostPublishedAt).toHaveBeenCalledExactlyOnceWith(
        MOCK_TENANT_ID,
        MOCK_POST_ID,
      );
      expect(readPostPublishedAt).not.toHaveBeenCalled();
    });

    it('reports the new date read from the store', async () => {
      vi.mocked(readStorePostPublishedAt).mockResolvedValue(
        MOCK_LATER_PUBLISHED_AT,
      );

      await expect(runCheck()).resolves.toEqual({
        state: SCHEDULED_POST_STATE.REDATED,
        publishedAt: MOCK_LATER_PUBLISHED_AT,
      });
    });

    it('is stale when the post was unpublished', async () => {
      vi.mocked(readStorePostPublishedAt).mockResolvedValue(undefined);

      await expect(runCheck()).resolves.toEqual(STALE);
    });
  });
});
